export function investment({price,mode,months,advance,rate,lease,saving}){
 if(![months,price,advance,rate,lease,saving].every(Number.isFinite)||months<=0||advance<0||advance>100||price<0||rate<0||lease<0)throw Error('Проверьте параметры')
 const buy=mode==='Покупка',rent=mode==='Лизинг',length=rent?36:months
 const deposit=buy?price:price*(rent?.2:advance/100)
 const balance=price-deposit,rateM=rate/1200
 const payment=buy?0:rent?lease:rateM===0?balance/length:balance*rateM/(1-(1+rateM)**(-length))
 const end=rent?price*.01:0
 const total=deposit+payment*length+end
 return {deposit,payment,length,end,total,net:saving*length-total,equivalent:total/length,monthly:saving-payment}
}
export const terminalSaving=(volume,fee,newFee,setup)=>Math.round(volume*(fee-newFee)/100)-setup
