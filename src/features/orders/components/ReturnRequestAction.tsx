import {useEffect,useRef,useState,type FormEvent} from 'react';
import axios from 'axios';
import {FiX} from 'react-icons/fi';
import type {Fulfillment} from '../types.ts';
import {useReturnRequest} from '../hooks/useOrders.ts';
import {Button,Feedback} from '../../profile/components/profile.styles.ts';
import {Badge,Dialog,Primary,ReturnForm} from './orders.styles.ts';

export function ReturnRequestAction({delivery,itemId,productName}:{delivery:Fulfillment;itemId:string;productName:string}){
 const [open,setOpen]=useState(false);
 const [reason,setReason]=useState('');
 const ref=useRef<HTMLDialogElement>(null);
 const mutation=useReturnRequest();
 const request=delivery.products.find(product=>product.id===itemId)?.return_request;
 useEffect(()=>{if(open&&!ref.current?.open)ref.current?.showModal();if(!open)ref.current?.close();},[open]);
 if(request)return <Badge $status="review">{request.status==='pending_review'?'Devolução solicitada · em análise':request.status==='approved'?'Devolução aprovada':'Devolução analisada'}</Badge>;
 const deliveredAt=delivery.delivered_at?Date.parse(delivery.delivered_at):NaN;
 if(!delivery.can_request_return||!Number.isFinite(deliveredAt)||Date.now()>deliveredAt+7*24*60*60*1000)return null;
 function close(){if(!mutation.isPending)setOpen(false);}
 async function submit(event:FormEvent){event.preventDefault();const trimmed=reason.trim();if(trimmed.length<10||trimmed.length>1000)return;try{await mutation.mutateAsync({orderId:delivery.id,itemId,reason:trimmed});setOpen(false);}catch{/* A mensagem aparece no formulário. */}}
 const error=axios.isAxiosError(mutation.error)?mutation.error.response?.data?.message:'Não foi possível enviar a solicitação. Tente novamente.';
 return <><Button type="button" onClick={()=>{mutation.reset();setReason('');setOpen(true);}}>Solicitar devolução</Button><Dialog ref={ref} aria-labelledby={`return-title-${itemId}`} onCancel={event=>{event.preventDefault();close();}} style={{maxWidth:480}}><header><h2 id={`return-title-${itemId}`}>Solicitar devolução</h2><Button type="button" onClick={close} disabled={mutation.isPending} aria-label="Fechar solicitação"><FiX/></Button></header><ReturnForm onSubmit={event=>void submit(event)}><p>Produto: <strong>{productName}</strong></p><small>Você pode solicitar a devolução em até 7 dias após a entrega. A solicitação será analisada; o envio não gera reembolso imediato.</small><label>Motivo da devolução<textarea value={reason} onChange={event=>setReason(event.target.value)} minLength={10} maxLength={1000} required placeholder="Conte o que aconteceu com este produto"/></label><small>{reason.trim().length}/1000 caracteres · mínimo de 10</small>{mutation.isError&&<Feedback role="alert" $error>{error||'Não foi possível enviar a solicitação. Tente novamente.'}</Feedback>}<div className="actions"><Button type="button" onClick={close} disabled={mutation.isPending}>Voltar</Button><Primary type="submit" disabled={mutation.isPending||reason.trim().length<10}>{mutation.isPending?'Enviando…':'Enviar solicitação'}</Primary></div></ReturnForm></Dialog></>;
}
