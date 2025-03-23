
import Grid from '@mui/material/Grid';
import ProductsTable from '../../components/third-party/ProductsList/ProductsList';
import OrderList from 'components/third-party/OrderList/OrderList';

export default function OrdersDefault() {

  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      <Grid item xs={12}>
        <OrderList />
      </Grid>
    </Grid>
  );
}
