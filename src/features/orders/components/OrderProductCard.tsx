import {FiArrowRight,FiCheckCircle,FiClock,FiTruck} from 'react-icons/fi';
import type {CheckoutDetail} from '../../checkout/types.ts';
import type {Order} from '../types.ts';
import {deliveryStatus,fulfillmentForProduct,orderDate,orderStatus,paymentLink,purchaseStatus} from '../utils/orders.ts';
import {money} from '../../cart/utils/cartTotals.ts';
import {Button} from '../../profile/components/profile.styles.ts';
import {OrderProducts} from './OrderProducts.tsx';
import {ReturnRequestAction} from './ReturnRequestAction.tsx';
import {Action,Badge,Card,CardFooter,CardHeader,DeliveryBox} from './orders.styles.ts';

export function OrderProductCard({order,product,onDetails}:{order:Order;product:CheckoutDetail['products'][number];onDetails:()=>void}){
 const delivery=fulfillmentForProduct(order,product.id);
 const status=delivery?deliveryStatus(delivery):purchaseStatus(order);
 const link=paymentLink(order);
 const total=Math.round(product.price*100)*product.quantity/100;
 return <Card>
  <CardHeader><div><h3>{delivery?`Pedido #${delivery.reference}`:`Compra #${order.checkoutId.slice(-8).toUpperCase()}`} · Item #{product.id}</h3><p>{orderDate(order.created_at)} · {delivery?.seller_name??'Aguardando confirmação da loja'}</p></div><Badge $status={status.key}>{['paid','delivered'].includes(status.key)?<FiCheckCircle/>:status.key==='shipped'?<FiTruck/>:<FiClock/>}{status.label}</Badge></CardHeader>
  <OrderProducts items={[product]}/>
  {delivery&&<DeliveryBox><p>{deliveryStatus(delivery).description}</p></DeliveryBox>}
  <CardFooter><div><small>Total deste produto · {product.quantity} {product.quantity===1?'unidade':'unidades'}</small><strong>{money(total)}</strong></div><div><Button type="button" onClick={onDetails} aria-label={`Ver detalhes de ${product.name}, item ${product.id}`}>Ver detalhes</Button>{delivery&&<ReturnRequestAction delivery={delivery} itemId={product.id} productName={product.name}/>} {orderStatus(order).key==='pending'&&link&&<Action to={link}>{order.payment_id?'Ver pagamento':'Continuar compra'}<FiArrowRight/></Action>}</div></CardFooter>
 </Card>;
}
