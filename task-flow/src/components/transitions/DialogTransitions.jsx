import { forwardRef } from 'react';
import Slide from '@mui/material/Slide';
import Fade from '@mui/material/Fade';
import Zoom from '@mui/material/Zoom';
import Grow from '@mui/material/Grow';

const SlideUp = forwardRef(function SlideUp(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});
const SlideDown = forwardRef(function SlideDown(props, ref) {
  return <Slide direction="down" ref={ref} {...props} />;
});
const FadeIn = forwardRef(function FadeIn(props, ref) {
  return <Fade ref={ref} {...props} />;
});
const ZoomIn = forwardRef(function ZoomIn(props, ref) {
  return <Zoom ref={ref} {...props} />;
});
const GrowIn = forwardRef(function GrowIn(props, ref) {
  return <Grow ref={ref} {...props} />;
});

export { SlideUp, SlideDown, FadeIn, ZoomIn, GrowIn };
export default { SlideUp, SlideDown, FadeIn, ZoomIn, GrowIn };
