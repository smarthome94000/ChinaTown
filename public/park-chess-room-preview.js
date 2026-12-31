// Task 41 visual-only online room. No joins, invitations, chat transport or server calls.
export function createParkChessRoomPreview(doc,{onMenuToggle=()=>{}}={}){
 const n=(tag,text='',attrs={})=>{const el=doc.createElement(tag);el.textContent=text;for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);return el};
 const button=(label,action)=>{const b=n('button',label,{type:'button'});if(action)b.onclick=action;else{b.disabled=true;b.title='Not connected yet';}return b};
 const room=n('section','',{class:'park-room-preview'});room.hidden=true;
 const list=n('ul','',{class:'room-player-list'});
 const field=(label,placeholder)=>{const l=n('label',label),input=n('input','',{type:'text',placeholder,disabled:''});l.append(input);return l};
 const leave=button('Leave room',()=>close());
 room.append(n('div','Room preview · not connected',{class:'room-preview-note'}),n('strong','Player List'),list,field('Display name','Guest 1'),button('Save name'),field('Invite link','Available when online'),button('Copy invite link'),leave);
 const menuToggle=button('Hide Menu',onMenuToggle);menuToggle.id='parkRoomMenuToggle';menuToggle.hidden=true;menuToggle.setAttribute('aria-controls','panel');
 const dock=n('aside','',{id:'parkRoomChatDock','aria-label':'Online room chat preview'});dock.hidden=true;
 const chat=n('section','',{id:'parkRoomChat'});chat.append(n('strong','Room Chat'),n('div','',{class:'chat-messages',role:'log','aria-label':'Room messages'}),field('Message','Chat not connected'),button('Send'));
 const chatToggle=button('Hide Chat Box',()=>setChatVisible(chat.hidden));chatToggle.id='parkRoomChatToggle';chatToggle.setAttribute('aria-controls','parkRoomChat');
 dock.append(chatToggle,chat);doc.body.append(menuToggle,dock);
 let active=false;
 function setChatVisible(visible){chat.hidden=!visible;chatToggle.textContent=visible?'Hide Chat Box':'Show Chat Box';chatToggle.setAttribute('aria-expanded',String(visible));}
 function setMenuVisible(visible){menuToggle.textContent=visible?'Hide Menu':'Show Menu';menuToggle.setAttribute('aria-expanded',String(visible));}
 function open(){
  active=true;room.hidden=false;menuToggle.hidden=false;dock.hidden=false;setMenuVisible(true);setChatVisible(true);doc.body.classList.add('park-online-preview');
 }
 function close(){active=false;room.hidden=true;menuToggle.hidden=true;dock.hidden=true;doc.body.classList.remove('park-online-preview');}
 function updatePlayers(count=2,seat=0){
  const seats=['North · Black','East · Pink','South · Blue','West · Gold'];
  const order=[seat,(seat+2)%4,(seat+1)%4,(seat+3)%4];
  list.replaceChildren(...order.map((s,i)=>n('li',(i===0?'Guest 1 (you)':i<count?'Waiting for guest':'AI bot')+' · '+seats[s])));
 }
 updatePlayers();setChatVisible(true);setMenuVisible(true);
 return {room,open,close,setMenuVisible,updatePlayers,get active(){return active}};
}
