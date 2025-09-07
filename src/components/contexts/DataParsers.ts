// 📊 데이터 파서들
import type { Student, Title, ClassInfo } from './CoreTypes';
import { parseDate } from './StorageHelpers';

export function parseStudents(data: any[]): Student[] {
  if (!Array.isArray(data)) return [];
  return data.map(student => ({
    ...student,
    missions: (student.missions || []).map((mission: any) => ({
      ...mission,
      assignedDate: parseDate(mission.assignedDate) || new Date(),
      completedDate: parseDate(mission.completedDate),
      deadline: parseDate(mission.deadline)
    })),
    personalData: student.personalData ? {
      ...student.personalData,
      // missionHistory의 날짜들도 파싱
      missionHistory: (student.personalData.missionHistory || []).map((mission: any) => ({
        ...mission,
        assignedDate: parseDate(mission.assignedDate) || new Date(),
        completedDate: parseDate(mission.completedDate),
        deadline: parseDate(mission.deadline)
      })),
      // submissionHistory의 날짜들도 파싱
      submissionHistory: (student.personalData.submissionHistory || []).map((submission: any) => ({
        ...submission,
        submittedDate: parseDate(submission.submittedDate)
      })),
      // praiseCards의 날짜들도 파싱
      praiseCards: (student.personalData.praiseCards || []).map((card: any) => ({
        ...card,
        receivedDate: parseDate(card.receivedDate),
        givenDate: parseDate(card.givenDate)
      })),
      // titles의 날짜들도 파싱
      titles: (student.personalData.titles || []).map((title: any) => ({
        ...title,
        awardedDate: parseDate(title.awardedDate),
        earnedDate: parseDate(title.earnedDate)
      }))
    } : undefined
  }));
}

export function parseClassInfo(data: any): ClassInfo {
  if (!data) return {
    schoolName: "학교명을 입력하세요",
    className: "학급명을 입력하세요",
    studentCount: 0,
    teacher: "선생님 성함을 입력하세요",
    createdAt: new Date()
  };
  return {
    ...data,
    createdAt: parseDate(data.createdAt) || new Date()
  };
}

export function parseTitles(data: any[]): Title[] {
  if (!Array.isArray(data)) return [];
  return data.map(title => ({
    ...title,
    createdDate: parseDate(title.createdDate) || new Date(),
    limitedPeriod: title.limitedPeriod ? {
      ...title.limitedPeriod,
      startDate: parseDate(title.limitedPeriod.startDate) || new Date(),
      endDate: parseDate(title.limitedPeriod.endDate) || new Date()
    } : undefined
  }));
}