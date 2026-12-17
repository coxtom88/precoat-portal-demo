import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'htmx.org';
import './portal.css';
const dialog=document.querySelector('dialog');
document.addEventListener('click',e=>{
 const card=e.target.closest('.app');
 if(card){dialog.querySelector('h2').textContent=card.querySelector('strong').textContent;dialog.querySelector('p').textContent=card.querySelector('.description').textContent;dialog.showModal()}
 if(e.target.closest('.close-dialog')||e.target===dialog)dialog.close();
});
