// Integration contract only, never packaged. Production needs authenticated server
// verification and atomic persistence, not a receipt or balance supplied by the client.
export async function reconcile(provider,ledger,account,operation){
 if(!provider)return "disabled";
 try{
   const receipt=await provider[operation](account);
   if(!receipt)return "empty";
   if(receipt.state!=="PURCHASED")return receipt.state==="PENDING"?"pending":"declined";
   const verified=await provider.verify(receipt,account);
   if(!verified||verified.account!==account||verified.product!=="twilight_guardian"||
      !verified.id||verified.app!=="com.wahjstudio.wahj"||verified.revoked)return "invalid";
   const first=await ledger.grantOnce(account,verified.id,verified.product,500);
   await provider.acknowledge(verified.id);
   return first?"granted":"restored";
 }catch{return "retry"}
}
