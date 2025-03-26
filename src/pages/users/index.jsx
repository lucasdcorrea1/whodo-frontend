
import Grid from '@mui/material/Grid';

import UsersList from 'components/third-party/UsersList/UsersList';

export default function UsersDefault() {

  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      <Grid item xs={12}>
        <UsersList />
      </Grid>
    </Grid>
  );
}
