import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import Box from '@mui/material/Box';
import Fade from '@mui/material/Fade';
import Slide from '@mui/material/Slide';
import useMediaQuery from '@mui/material/useMediaQuery';

const DURATION = { enter: 220, exit: 150 };

function PageTransition({ children, mode = 'fade', timeout, keyProp }) {
  const location = useLocation();
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const nodeRef = useRef(null);

  useEffect(() => {
    if (nodeRef.current) {
      nodeRef.current.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    }
  }, [location.pathname]);

  const nodeKey = keyProp || location.pathname;

  if (reduceMotion) {
    return (
      <Box key={nodeKey} sx={{ width: '100%' }}>
        {children}
      </Box>
    );
  }

  const t = timeout || DURATION;

  if (mode === 'slide') {
    return (
      <Box key={nodeKey} sx={{ width: '100%' }}>
        <Slide
          direction="up"
          in
          timeout={t}
          nodeRef={nodeRef}
        >
          <Box ref={nodeRef} sx={{ width: '100%' }}>
            {children}
          </Box>
        </Slide>
      </Box>
    );
  }

  return (
    <Box key={nodeKey} sx={{ width: '100%' }}>
      <Fade
        in
        timeout={t}
        nodeRef={nodeRef}
      >
        <Box ref={nodeRef} sx={{ width: '100%' }}>
          {children}
        </Box>
      </Fade>
    </Box>
  );
}

export default PageTransition;
