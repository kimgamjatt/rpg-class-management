import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Sparkles, Heart, Star } from 'lucide-react';

interface StudentWelcomeOverlayProps {
  student: any;
  isQRAccess?: boolean;
  onClose: () => void;
}

export function StudentWelcomeOverlay({ student, isQRAccess = false, onClose }: StudentWelcomeOverlayProps) {
  const [showOverlay, setShowOverlay] = useState(true);
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    if (isQRAccess) {
      // 카운트다운 시작
      const countdownInterval = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(countdownInterval);
            setShowOverlay(false);
            setTimeout(onClose, 500); // 애니메이션 완료 후 닫기
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(countdownInterval);
    }
  }, [isQRAccess, onClose]);

  const handleClose = () => {
    setShowOverlay(false);
    setTimeout(onClose, 300);
  };

  if (!showOverlay) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={handleClose}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 50 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0, y: 50 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
        >
          <Card className="w-full max-w-md mx-auto bg-gradient-to-br from-purple-100 via-pink-50 to-blue-100 border-2 border-purple-200 shadow-2xl">
            <CardContent className="p-8 text-center space-y-6">
              {/* 환영 아이콘 */}
              <motion.div
                animate={{ 
                  rotate: [0, 10, -10, 0],
                  scale: [1, 1.1, 1]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  repeatDelay: 1
                }}
                className="flex justify-center"
              >
                <div className="relative">
                  <div className="w-20 h-20 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-4xl">
                    🎮
                  </div>
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="absolute -top-2 -right-2"
                  >
                    <Sparkles className="w-6 h-6 text-yellow-400" />
                  </motion.div>
                </div>
              </motion.div>

              {/* 환영 메시지 */}
              <div className="space-y-3">
                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-2xl font-bold text-purple-900"
                >
                  안녕하세요, {student.name}님! 🌟
                </motion.h2>
                
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-purple-700 font-medium"
                >
                  {isQRAccess ? '📱 QR 코드로 접속해주셨네요!' : '💻 개인 페이지에 오신 것을 환영합니다!'}
                </motion.p>

                {/* 학생 정보 요약 */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 }}
                  className="bg-white/70 rounded-lg p-4 space-y-2"
                >
                  <div className="flex items-center justify-center gap-2 text-sm">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span className="font-semibold text-purple-800">
                      레벨 {student.level || 1}
                    </span>
                  </div>
                  
                  {student.experience !== undefined && (
                    <div className="text-xs text-purple-600">
                      경험치: {student.experience}/{student.maxExperience || 100}
                    </div>
                  )}

                  {student.personalData?.wallet && (
                    <div className="flex justify-center gap-3 text-xs text-purple-600">
                      {student.personalData.wallet.meso && (
                        <span>💰 메소: {student.personalData.wallet.meso}</span>
                      )}
                      {student.personalData.wallet.diamond && (
                        <span>💎 다이아: {student.personalData.wallet.diamond}</span>
                      )}
                    </div>
                  )}
                </motion.div>
              </div>

              {/* QR 접근 시 추가 메시지 */}
              {isQRAccess && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                  className="bg-blue-50 rounded-lg p-3 border border-blue-200"
                >
                  <div className="flex items-center justify-center gap-2 text-sm text-blue-700 font-medium">
                    <Heart className="w-4 h-4" />
                    나만의 전용 페이지입니다!
                  </div>
                  <p className="text-xs text-blue-600 mt-1">
                    이 페이지를 북마크하시면 다음에도 쉽게 접속할 수 있어요
                  </p>
                </motion.div>
              )}

              {/* 닫기 버튼 */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
              >
                <Button
                  onClick={handleClose}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold py-3 rounded-xl"
                >
                  시작하기 ✨
                </Button>
              </motion.div>

              {/* 자동 닫기 안내 */}
              {isQRAccess && countdown > 0 && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.2 }}
                  className="text-xs text-gray-500"
                >
                  {countdown}초 후 자동으로 사라집니다
                </motion.p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}