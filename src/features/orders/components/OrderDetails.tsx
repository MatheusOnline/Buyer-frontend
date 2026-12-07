import {useEffect,useRef} from 'react';
import {FiX} from 'react-icons/fi';
import {useOrderDetail} from '../hooks/useOrders.ts';
import {deliveryStatus,fulfillmentForProduct,orderDate,purchaseStatus,paymentLink} from '../utils/orders.ts';
import {money} from '../../cart/utils/cartTotals.ts';
import {Button,Feedback} from '../../profile/components/profile.styles.ts';
import {Skeleton} from '../../../shared/components/ui/Skeleton/Skeleton.tsx';
import {OrderProducts} from './OrderProducts.tsx';
import {DeliveryProgress} from './DeliveryProgress.tsx';
import {DeliveryActions} from './DeliveryActions.tsx';
import {Action,Badge,DeliveryBox,Detail,Dialog,Disclosure,ItemTotal} from './orders.styles.ts';

export function OrderDetails({id,productId,onClose}:{id:string;productId:string;onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null);
 const query=useOrderDetail(id);
 const order=query.data;
 const product=order?.products.find(item=>item.id===productId);
 const delivery=order&&fulfillmentForProduct(order,productId);
 const state=delivery?deliveryStatus(delivery):order?purchaseStatus(order):null;
 const link=order&&order.status!=='paid'?paymentLink(order):null;
 const address=delivery?.delivery_address??order?.address;
 const productTotal=product?Math.round(product.price*100)*product.quantity/100:0;
 useEffect(()=>{const dialog=ref.current;dialog?.showModal();return()=>dialog?.close();},[]);
 return <Dialog ref={ref} aria-labelledby="order-detail-title" onCancel={onClose}>
  <header><div><h2 id="order-detail-title">{delivery?`Pedido #${delivery.reference}`:`Compra #${id.slice(-8).toUpperCase()}`} · Item #{productId}</h2>{order?.created_at&&<small>Realizado em {orderDate(order.created_at)}</small>}</div><Button type="button" onClick={onClose} aria-label="Fechar detalhes"><FiX/></Button></header>
  {query.isLoading?<div aria-label="Carregando detalhes" aria-busy="true"><Skeleton height="340px"/></div>:!order||!product?<><Feedback role="alert" $error>Não foi possível carregar os detalhes deste produto.</Feedback><Button disabled={query.isFetching} onClick={()=>query.refetch()}>Tentar novamente</Button></>:<Detail>
   {state&&<Badge $status={state.key} style={{alignSelf:'flex-start'}}>{state.label}</Badge>}
   {query.isError&&<Feedback role="alert" $error>Não foi possível atualizar o pedido. Exibimos a última consulta.</Feedback>}
   <OrderProducts items={[product]}/>
   {delivery?<DeliveryBox><div className="store-row"><h3>{delivery.seller_name}</h3></div><DeliveryProgress delivery={delivery}/>{delivery.products.length>1&&<small>O acompanhamento e a confirmação de recebimento valem para todo o pacote desta loja.</small>}<DeliveryActions delivery={delivery}/></DeliveryBox>:order.status==='paid'&&<p>Pagamento confirmado. O acompanhamento aparecerá assim que o pedido for processado pela loja.</p>}
   <ItemTotal><span>Total deste produto</span><strong>{money(productTotal)}</strong></ItemTotal>
   <Disclosure><summary>Compra, pagamento e endereço</summary><dl><dt>Total da compra</dt><dd>{money(order.total)}</dd><dt>Forma de pagamento</dt><dd>{order.payment_method==='pix'?'Pix':order.payment_method==='card'?'Cartão':'Ainda não selecionada'}</dd></dl>{address?<p>{address.label&&<>{address.label}<br/></>}{[address.street,address.number].filter(Boolean).join(', ')}{address.complement?` · ${address.complement}`:''}<br/>{[address.district,address.city].filter(Boolean).join(' · ')}{address.postal_code&&<><br/>CEP {address.postal_code}</>}{address.reference&&<><br/>Referência: {address.reference}</>}</p>:<p>Nenhum endereço disponível para esta compra.</p>}</Disclosure>
   {link&&<Action to={link}>{order.payment_id?'Ver pagamento':'Continuar compra'}</Action>}
  </Detail>}
 </Dialog>;
}
