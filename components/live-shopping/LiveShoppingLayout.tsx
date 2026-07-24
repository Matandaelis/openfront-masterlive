'use client';

import { ReactNode, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LiveShoppingLayoutProps {
  children: ReactNode;
  videoElement?: ReactNode;
  sidebarContent?: ReactNode;
  showSidebar?: boolean;
  isMobile?: boolean;
}

export function LiveShoppingLayout({
  children,
  videoElement,
  sidebarContent,
  showSidebar = true,
  isMobile = false,
}: LiveShoppingLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const [videoMinimized, setVideoMinimized] = useState(false);

  useEffect(() => {
    setSidebarOpen(!isMobile);
  }, [isMobile]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 100,
        damping: 12,
      },
    },
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-black">
      {/* Header with minimal control */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-b from-slate-900 to-transparent border-b border-slate-800">
        <motion.h1
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-lg md:text-2xl font-bold text-white"
        >
          Live Shopping
        </motion.h1>
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setVideoMinimized(!videoMinimized)}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
            title={videoMinimized ? 'Expand video' : 'Minimize video'}
          >
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              {videoMinimized ? (
                <path d="M7 14c-1.66 0-3-1.34-3-3 0-1.31.84-2.41 2-2.83V8c0-.55.45-1 1-1s1 .45 1 1v.34c1.16.42 2 1.52 2 2.83 0 1.66-1.34 3-3 3zm13.71-9.71L19 2h-3v2h2.29L9 13.29V10H7v6h6v-2h-3.29L20.71 4.29l1-1z" />
              ) : (
                <path d="M7 14c-1.66 0-3-1.34-3-3 0-1.31.84-2.41 2-2.83V8c0-.55.45-1 1-1s1 .45 1 1v.34c1.16.42 2 1.52 2 2.83 0 1.66-1.34 3-3 3zm13.71-9.71L19 2h-3v2h2.29L9 13.29V10H7v6h6v-2h-3.29L20.71 4.29l1-1z" />
              )}
            </svg>
          </motion.button>
          {showSidebar && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors md:hidden"
            >
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
              </svg>
            </motion.button>
          )}
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Video/Main Content Area */}
        <motion.div
          layout
          className={`flex-1 flex flex-col transition-all duration-300 ${
            sidebarOpen && !isMobile ? 'md:w-3/4' : 'w-full'
          }`}
        >
          <AnimatePresence>
            {videoElement && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 overflow-hidden relative"
              >
                {videoElement}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main content below video */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="flex-1 overflow-auto p-4 space-y-4"
          >
            <motion.div variants={itemVariants}>{children}</motion.div>
          </motion.div>
        </motion.div>

        {/* Sidebar */}
        <AnimatePresence>
          {showSidebar && sidebarOpen && (
            <motion.div
              initial={{ x: isMobile ? 300 : 0, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: isMobile ? 300 : 0, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className={`${
                isMobile
                  ? 'fixed inset-y-12 right-0 w-full max-w-sm z-50 shadow-2xl'
                  : 'w-1/4 border-l border-slate-800'
              } bg-gradient-to-b from-slate-900 to-black overflow-auto`}
            >
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="p-4 space-y-4 h-full"
              >
                <motion.div variants={itemVariants} className="h-full">
                  {sidebarContent}
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
