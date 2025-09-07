import { Hono } from "hono";
import { createClient } from "@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

// 파일 업로드를 위한 버킷 생성
async function ensureBucketExists(bucketName: string) {
  try {
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === bucketName);
    
    if (!bucketExists) {
      const { error } = await supabase.storage.createBucket(bucketName, {
        public: false, // private bucket for security
        allowedMimeTypes: [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'application/vnd.ms-powerpoint',
          'application/vnd.openxmlformats-officedocument.presentationml.presentation',
          'image/jpeg',
          'image/png',
          'image/gif',
          'image/webp',
          'video/mp4',
          'video/avi',
          'video/quicktime',
          'audio/mpeg',
          'audio/wav',
          'text/plain'
        ],
        fileSizeLimit: 50 * 1024 * 1024 // 50MB limit
      });
      
      if (error) {
        console.log('Error creating bucket:', error);
        throw error;
      }
      console.log(`Created bucket: ${bucketName}`);
    }
  } catch (error) {
    console.log('Error in ensureBucketExists:', error);
    throw error;
  }
}

// 파일 업로드 엔드포인트
app.post("/make-server-45357f6a/upload-file", async (c) => {
  try {
    const bucketName = 'make-45357f6a-class-files';
    await ensureBucketExists(bucketName);

    const formData = await c.req.formData();
    const file = formData.get('file') as File;
    const postId = formData.get('postId') as string;
    const uploaderId = formData.get('uploaderId') as string || 'teacher';

    if (!file) {
      return c.json({ error: 'No file provided' }, 400);
    }

    // 파일 확장자 체크
    const allowedExtensions = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.jpg', '.jpeg', '.png', '.gif', '.webp', '.mp4', '.avi', '.mov', '.mp3', '.wav', '.txt'];
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    
    if (!allowedExtensions.includes(fileExtension)) {
      return c.json({ error: 'File type not allowed' }, 400);
    }

    // 파일 크기 체크 (50MB)
    if (file.size > 50 * 1024 * 1024) {
      return c.json({ error: 'File too large. Maximum size is 50MB' }, 400);
    }

    // 안전한 파일명 생성
    const timestamp = new Date().getTime();
    const randomId = Math.random().toString(36).substring(2, 15);
    const safeFileName = `${timestamp}_${randomId}_${file.name.replace(/[^a-zA-Z0-9가-힣._-]/g, '_')}`;
    const filePath = `${uploaderId}/${postId}/${safeFileName}`;

    // 파일을 ArrayBuffer로 변환
    const arrayBuffer = await file.arrayBuffer();

    // Supabase Storage에 파일 업로드
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(filePath, arrayBuffer, {
        contentType: file.type,
        upsert: false
      });

    if (uploadError) {
      console.log('Upload error:', uploadError);
      return c.json({ error: 'Failed to upload file' }, 500);
    }

    // 서명된 URL 생성 (24시간 유효)
    const { data: signedUrlData, error: signedUrlError } = await supabase.storage
      .from(bucketName)
      .createSignedUrl(filePath, 86400); // 24 hours

    if (signedUrlError) {
      console.log('Signed URL error:', signedUrlError);
      return c.json({ error: 'Failed to create download URL' }, 500);
    }

    // 파일 정보를 데이터베이스에 저장
    const fileInfo = {
      id: randomId,
      name: file.name,
      size: file.size,
      type: file.type,
      path: filePath,
      postId: postId,
      uploaderId: uploaderId,
      uploadedAt: new Date().toISOString(),
      downloadUrl: signedUrlData.signedUrl
    };

    // KV 스토어에 파일 정보 저장
    await kv.set(`file:${randomId}`, fileInfo);

    return c.json({
      success: true,
      file: {
        id: fileInfo.id,
        name: fileInfo.name,
        size: Math.round(fileInfo.size / 1024) + 'KB',
        type: fileExtension,
        url: fileInfo.downloadUrl
      }
    });

  } catch (error) {
    console.log('File upload error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// 파일 다운로드 URL 갱신 엔드포인트 (서명된 URL이 만료되었을 때 사용)
app.get("/make-server-45357f6a/refresh-file-url/:fileId", async (c) => {
  try {
    const fileId = c.req.param('fileId');
    const bucketName = 'make-45357f6a-class-files';

    // 파일 정보 조회
    const fileInfo = await kv.get(`file:${fileId}`);
    if (!fileInfo) {
      return c.json({ error: 'File not found' }, 404);
    }

    // 새 서명된 URL 생성
    const { data: signedUrlData, error: signedUrlError } = await supabase.storage
      .from(bucketName)
      .createSignedUrl(fileInfo.path, 86400);

    if (signedUrlError) {
      console.log('Signed URL refresh error:', signedUrlError);
      return c.json({ error: 'Failed to refresh download URL' }, 500);
    }

    // 업데이트된 URL로 파일 정보 갱신
    const updatedFileInfo = {
      ...fileInfo,
      downloadUrl: signedUrlData.signedUrl,
      lastRefreshed: new Date().toISOString()
    };

    await kv.set(`file:${fileId}`, updatedFileInfo);

    return c.json({
      success: true,
      downloadUrl: signedUrlData.signedUrl
    });

  } catch (error) {
    console.log('File URL refresh error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// 파일 삭제 엔드포인트
app.delete("/make-server-45357f6a/delete-file/:fileId", async (c) => {
  try {
    const fileId = c.req.param('fileId');
    const bucketName = 'make-45357f6a-class-files';

    // 파일 정보 조회
    const fileInfo = await kv.get(`file:${fileId}`);
    if (!fileInfo) {
      return c.json({ error: 'File not found' }, 404);
    }

    // Supabase Storage에서 파일 삭제
    const { error: deleteError } = await supabase.storage
      .from(bucketName)
      .remove([fileInfo.path]);

    if (deleteError) {
      console.log('File delete error:', deleteError);
      return c.json({ error: 'Failed to delete file' }, 500);
    }

    // KV 스토어에서 파일 정보 삭제
    await kv.del(`file:${fileId}`);

    return c.json({ success: true });

  } catch (error) {
    console.log('File deletion error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// 게시글의 모든 파일 조회 엔드포인트
app.get("/make-server-45357f6a/post-files/:postId", async (c) => {
  try {
    const postId = c.req.param('postId');
    
    // 게시글에 연결된 모든 파일 조회
    const files = await kv.getByPrefix(`file:`);
    const postFiles = files.filter((file: any) => file.postId === postId);

    return c.json({
      success: true,
      files: postFiles
    });

  } catch (error) {
    console.log('Get post files error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

export default app;