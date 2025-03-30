// material-ui
import { useTheme } from '@mui/material/styles';
import { useCompany } from 'contexts/company/CompanyContext';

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
  const{ currentCompany } = useCompany();
  
  console.log({currentCompany});
  
  const img = currentCompany?.logoUrl || 'https://whodo-bucket-s3.s3.amazonaws.com/images/1743202208147726719_brillify.png';
  return (
    /**
     * if you want to use image instead of svg uncomment following, and comment out <svg> element.
     *
    *
    */
    <>
      <img src={img} style={{ width: 60, height: 60 }} />
    </>
  );
};

export default Logo;
