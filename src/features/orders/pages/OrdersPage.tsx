import {useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {FiArrowRight,FiRefreshCw,FiShoppingBag} from 'react-icons/fi';
import {useOrders} from '../hooks/useOrders.ts';
import {orderFilter,orderPage} from '../utils/orders.ts';
import {OrderProductCard} from '../components/OrderProductCard.tsx';
import {OrderDetails} from '../components/OrderDetails.tsx';
import {Action,Empty,Filter,Filters,Header,Pagination} from '../components/orders.styles.ts';
import {Button,Feedback} from '../../profile/components/profile.styles.ts';
import {Skeleton} from '../../../shared/components/ui/Skeleton/Skeleton.tsx';
import type {OrderFilter} from '../types.ts';

const filters:{value:OrderFilter;label:string}[]=[
 {value:'all',label:'Todas'},
 {value:'pending',label:'Pendentes'},
 {value:'paid',label:'Pagas'},
 {value:'closed',label:'Encerradas'},
];

type SelectedProduct={checkoutId:string;productId:string};

export default function OrdersPage(){
 const [params,setParams]=useSearchParams();
 const page=orderPage(params.get('page'));
 const filter=orderFilter(params.get('status'));
 const query=useOrders(page,filter);
 const data=query.data?.data;
 const [selected,setSelected]=useState<SelectedProduct|null>(null);
 function navigate(nextPage:number,nextFilter:OrderFilter=filter){
  const next=new URLSearchParams(params);
  if(nextPage>1)next.set('page',String(nextPage));else next.delete('page');
  if(nextFilter!=='all')next.set('status',nextFilter);else next.delete('status');
  setParams(next);
 }
 return <>
  <Header><div><h2>Minhas compras</h2><p>Acompanhe cada produto, do pagamento à entrega.</p></div><Button type="button" onClick={()=>query.refetch()} disabled={query.isFetching}><FiRefreshCw/>{query.isFetching?'Atualizando…':'Atualizar'}</Button></Header>
  <Filters role="group" aria-label="Filtrar compras">{filters.map(item=><Filter key={item.value} $active={filter===item.value} aria-pressed={filter===item.value} onClick={()=>navigate(1,item.value)}>{item.label}</Filter>)}</Filters>
  {query.isLoading?<div aria-busy="true" aria-label="Carregando compras"><Skeleton height="250px"/><Skeleton height="250px"/></div>:!data?<Empty role="alert"><FiShoppingBag/><h3>Não foi possível carregar suas compras</h3><p>Confira sua conexão e tente novamente.</p><Button disabled={query.isFetching} onClick={()=>query.refetch()}>Tentar novamente</Button></Empty>:<>
   {query.isError&&<Feedback role="alert" $error>Não foi possível atualizar a lista. Os dados abaixo são da última consulta.</Feedback>}
   {data.orders.length===0?<Empty><FiShoppingBag/><h3>{page>1?'Nenhuma compra nesta página':filter==='all'?'Suas próximas descobertas começam aqui':'Nenhuma compra neste filtro'}</h3><p>{filter==='all'&&page===1?'Quando iniciar uma compra, os produtos e o pagamento aparecerão aqui.':'Escolha outro filtro ou volte para a primeira página.'}</p>{page>1||filter!=='all'?<Button onClick={()=>navigate(1,'all')}>Ver todas as compras</Button>:<Action to="/search">Explorar produtos <FiArrowRight/></Action>}</Empty>:data.orders.flatMap(order=>order.products.map(product=><OrderProductCard key={`${order.checkoutId}:${product.id}`} order={order} product={product} onDetails={()=>setSelected({checkoutId:order.checkoutId,productId:product.id})}/>))}
   {data.pagination.totalPages>1&&<Pagination aria-label="Páginas de compras"><Button disabled={page<=1} onClick={()=>navigate(page-1)}>Anterior</Button><span>Página {page} de {data.pagination.totalPages}</span><Button disabled={page>=data.pagination.totalPages} onClick={()=>navigate(page+1)}>Próxima</Button></Pagination>}
  </>}
  {selected&&<OrderDetails key={`${selected.checkoutId}:${selected.productId}`} id={selected.checkoutId} productId={selected.productId} onClose={()=>setSelected(null)}/>}
 </>;
}
