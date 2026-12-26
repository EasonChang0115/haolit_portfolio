'use client'

import { motion } from 'framer-motion'

const TransitionEffect = () => {
  return (
    <>
      <motion.div
        id="loader-wrapper"
        className="fixed top-0 bottom-0 right-full w-screen h-screen z-30 bg-light dark:bg-dark"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 1.6, ease: 'easeInOut' }}
      >
        <div className="loader-main">
          <div className="animation-container">
            <div className="lightning-container">
              <div className="lightning white"></div>
              <div className="lightning red"></div>
            </div>
            <div className="boom-container">
              <div className="shape circle big white"></div>
              <div className="shape circle white"></div>
              <div className="shape triangle big yellow"></div>
              <div className="shape disc white"></div>
              <div className="shape triangle blue"></div>
            </div>
            <div className="boom-container second">
              <div className="shape circle big white"></div>
              <div className="shape circle white"></div>
              <div className="shape disc white"></div>
              <div className="shape triangle blue"></div>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  )
}

export default TransitionEffect
