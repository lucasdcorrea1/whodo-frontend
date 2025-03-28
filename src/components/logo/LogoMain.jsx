// material-ui
import { useTheme } from '@mui/material/styles';

/**
 * if you want to use image instead of <svg> uncomment following.
 *
 * import logoDark from 'assets/images/logo-dark.svg';
 * import logo from 'assets/images/logo.svg';
 *
 */

// ==============================|| LOGO SVG ||============================== //

const Logo = () => {
  const theme = useTheme();

  return (
    /**
     * if you want to use image instead of svg uncomment following, and comment out <svg> element.
     *
    *
    */
    <>
      <img src="https://whodo-bucket-s3.s3.amazonaws.com/images/1743202208147726719_brillify.png" style={{ width: 60, height: 80, transform: 'rotate(90deg)' }} />
    </>
  );
};

export default Logo;
