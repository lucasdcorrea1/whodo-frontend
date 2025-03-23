
import Grid from '@mui/material/Grid';

import CompaniesList from 'components/third-party/CompaniesList/CompaniesList';

export default function CompaniesDefault() {

  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      <Grid item xs={12}>
        <CompaniesList />
      </Grid>
    </Grid>
  );
}
