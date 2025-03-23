
import Grid from '@mui/material/Grid';
import ProductsTable from '../../components/third-party/ProductsList/ProductsList';
import CustomerList from 'components/third-party/CustomerList/CustomerList';

export default function CustomerDefault() {

  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      <Grid item xs={12}>
        <CustomerList />
      </Grid>
    </Grid>
  );
}
