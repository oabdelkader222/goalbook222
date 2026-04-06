import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const random = (min, max) => Math.random() * (max - min) + min;

const BALL_COUNT = 18;

const balls = Array.from({ length: BALL_COUNT }, (_, i) => ({
  id: i,
  x: random(0, 100),       // starting x% across screen
  delay: random(0, 0.6),
  size: random(24, 52),
  duration: random(1.2, 2.2),
  rotate: random(-360, 360),
  drift: random(-15, 15),   // horizontal drift while flying up
}));

export default function FootballCelebration({ show }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (show) {
      setVisible(true);
      const t = setTimeout(() => setVisible(false), 2800);
      return () => clearTimeout(t);
    }
  }, [show]);

  return (
    <AnimatePresence>
      {visible && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {balls.map(ball => (
            <motion.div
              key={ball.id}
              initial={{ bottom: '-60px', x: `${ball.x}vw`, opacity: 1, rotate: 0 }}
              animate={{
                bottom: '110vh',
                x: `calc(${ball.x}vw + ${ball.drift}vw)`,
                opacity: [1, 1, 0],
                rotate: ball.rotate,
              }}
              transition={{ duration: ball.duration, delay: ball.delay, ease: 'easeOut' }}
              style={{ position: 'absolute', fontSize: ball.size }}
            >
              ⚽
            </motion.div>
          ))}
        </div>
      )}
    </AnimatePresence>
  );
}
