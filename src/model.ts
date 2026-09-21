export type FactStatus='observed'|'verified'|'live'|'operational';
export type AccountState='scanning'|'observed'|'claimed'|'connected'|'autonomy_enabled';
export type CapabilityState='available'|'requires_integration'|'requires_policy'|'requires_approval'|'unavailable';
export type ActionType='DISCOVER'|'ASK'|'QUOTE'|'NEGOTIATE'|'BOOK'|'PAY'|'MODIFY'|'CANCEL'|'REQUEST'|'EXECUTE'|'VERIFY';
export interface HotelFact<T=string>{id:string;key:string;label:string;category:string;value:T|null;status:FactStatus;sourceType:'website'|'hotel'|'travelline'|'bnovo'|'other';sourceUrl?:string;sourceLabel:string;confidence:number;lastCheckedAt:string;conflict?:boolean;alternatives?:{value:string;url:string}[];evidence?:string;demo?:boolean}
export interface Source{id:string;url:string;label:string;status:'read'|'failed'|'linked';checkedAt:string;kind?:string;error?:string}
export interface Hotel{id:string;name:string;url:string;facts:HotelFact[];sources:Source[];images:{hero:string;room:string;restaurant:string;overview?:string};coverageGroups?:Record<string,string[]>;scannedAt:string;partial:boolean;jsonLdCount:number;menuLinks:string[]}
export interface RoomType{id:string;name:string;area?:number;factIds:string[]}
export interface Restaurant{id:string;name:string;factIds:string[];menu:MenuItem[]}
export interface MenuItem{id:string;name:string;price:number|null;sourceUrl:string}
export interface Service{id:string;name:string;factIds:string[]}
export interface Space extends Service{}; export interface Amenity extends Service{}
export interface Policy{id:string;name:string;mode:'off'|'ask'|'auto';value:number;confirmed:boolean;demo:boolean}
export interface Capability{id:ActionType;state:CapabilityState;reason:string}
export interface Integration{provider:'TravelLine'|'Bnovo';mode:'Demo'|'Live';version:string;permissions:string[]}
export interface AgentRequest{id:string;source:'Sber'|'8ty'|'Direct'|'Other AI';status:string;demo:boolean;createdAt:string;guest:Guest;quote?:Quote;approval?:Approval;reservation?:Reservation;timeline:string[]}
export interface Quote{id:string;room:string;roomAmount:number;earlyAmount:number;transferAmount:number;discount:number;total:number;demo:boolean}
export interface Reservation{id:string;quoteId:string;status:'confirmed'|'cancelled';demo:boolean;verified:boolean}
export interface Guest{id:string;name:string;adults:number;children:number};export interface Stay{id:string;guestId:string;reservationId:string;arrival:string;departure:string}
export interface Task{id:string;requestId:string;category:string;status:string;createdAt:string;demo:boolean;timeline:string[]}
export interface Approval{id:string;actionType:ActionType;status:'pending'|'approved'|'rejected'}
export interface AgentAction{id:string;actor:'guest'|'sber_agent'|'hotel_agent'|'hotel_staff'|'system';actionType:ActionType|string;tool?:string;policyId?:string;approvalStatus?:'not_required'|'pending'|'approved'|'rejected';status:'started'|'completed'|'failed';reasonSummary:string;createdAt:string;demo:boolean}
export interface Outcome{type:'revenue'|'commission_saved'|'ancillary_revenue'|'staff_time_saved'|'request_completed'|'guest_recovery';value?:number;currency?:string;sourceActionId:string;demo:boolean}
export interface Store{pmsRooms?:Record<string,{housekeeping:string}>;pmsBookings?:Record<string,{status?:string;paid?:number}>;version:1;hotel:Hotel|null;state:AccountState;claimed:boolean;integration:Integration|null;policies:Policy[];requests:AgentRequest[];actions:AgentAction[];outcomes:Outcome[];tasks:Task[]}
