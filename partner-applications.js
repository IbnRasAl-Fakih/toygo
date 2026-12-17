/* Partner application submissions use a separate authenticated admin session. */
let partnerAppClient;
let partnerAppRows = [];
function partnerApplicationsClient() {
  if (!window.supabase?.createClient || !window.TOYGO_REVIEW_CONFIG) throw new Error('Сервис заявок недоступен.');
  if (!partnerAppClient) partnerAppClient = window.supabase.createClient(TOYGO_REVIEW_CONFIG.url, TOYGO_REVIEW_CONFIG.publishableKey, {auth:{storageKey:'toygo-partner-admin-auth-v1',detectSessionInUrl:false}});
  return partnerAppClient;
}
function openPartnerApplication() {
  openModal('Стать партнёром', `<div class="partner-application-content"><p>Расскажите о компании — администратор рассмотрит заявку.</p><form id="partner-application-form" onsubmit="submitPartnerApplication(event)">
  <label class="field">Название организации *<input name="organization" required minlength="2" maxlength="150" autocomplete="organization"></label>
  <label class="field">Контактное лицо *<input name="contact_name" required minlength="2" maxlength="100" autocomplete="name"></label>
  <label class="field">Телефон *<input name="phone" type="tel" required minlength="7" maxlength="30" pattern="[+0-9 ()-]{7,30}" autocomplete="tel"></label>
  <label class="field">Электронная почта *<input name="email" type="email" required maxlength="254" autocomplete="email"></label>
  <label class="field">Город *<input name="city" required minlength="2" maxlength="100" value="Алматы" autocomplete="address-level2"></label>
  <label class="field">Направление *<select name="category" required><option value="">Выберите направление</option><option>Банкетный зал</option><option>Агентство</option><option>Ведущий</option><option>Фото и видео</option><option>Декор</option><option>Другое</option></select></label>
  <label class="field">О компании<textarea name="message" maxlength="2000" rows="3"></textarea></label>
  <label class="check"><input type="checkbox" required> Согласен на обработку контактных данных для рассмотрения заявки</label>
  <p class="partner-application-error" role="alert"></p></form></div><div class="partner-application-footer"><button type="submit" form="partner-application-form" class="btn">Отправить заявку</button></div>`, 'partner-application-modal');
}
async function submitPartnerApplication(event) {
  event.preventDefault(); const form=event.currentTarget, button=document.querySelector('[form=partner-application-form]'), error=form.querySelector('.partner-application-error');
  if (!form.reportValidity()) return;
  const f=new FormData(form), params={}; for (const key of ['organization','contact_name','phone','email','city','category','message']) params['p_'+key]=String(f.get(key)||'').trim();
  button.disabled=true; error.textContent='';
  try { const result=await partnerApplicationsClient().rpc('submit_partner_application',params); if(result.error) throw result.error; closeModal(); openModal('Заявка отправлена','<p>Спасибо! Заявка передана на рассмотрение.</p>'); }
  catch(e) { error.textContent='Не удалось отправить заявку. Попробуйте ещё раз позже.'; button.disabled=false; }
}
function partnerApplicationsAdmin() { return `<details class="partner-applications-section"><summary>Заявки на партнёрство</summary><div id="partner-applications-admin" class="p15-panel" aria-live="polite">Загрузка…</div></details>`; }
async function loadPartnerApplicationsAdmin() {
  const host=document.getElementById('partner-applications-admin'); if (!host) return;
  try {
    const client=partnerApplicationsClient(), {data:{session},error}=await client.auth.getSession(); if(error) throw error;
    if(!host.isConnected) return;
    if(!session) { host.innerHTML=`<h2>Вход администратора</h2><p>Для доступа к заявкам войдите под учётной записью администратора.</p><form onsubmit="partnerAdminLogin(event)"><label class="field">Электронная почта<input name="email" type="email" required autocomplete="username"></label><label class="field">Пароль<input name="password" type="password" required autocomplete="current-password"></label><p class="partner-application-error" role="alert"></p><button class="btn" type="submit">Войти</button></form>`; return; }
    const result=await client.from('partner_applications').select('*').order('created_at',{ascending:false}); if(result.error) throw result.error;
    const check=await client.from('reviewers').select('role,is_active').eq('id',session.user.id).maybeSingle(); if(check.error || !check.data?.is_active || check.data.role!=='admin') { host.innerHTML='<p>У этой учётной записи нет прав администратора.</p><button class="btn sec" onclick="partnerAdminLogout()">Выйти</button>'; return; }
    if(!host.isConnected) return; partnerAppRows=result.data;
    const labels={SUBMITTED:'Новая',IN_PROGRESS:'В работе',APPROVED:'Одобрена',REJECTED:'Отклонена'};
    host.innerHTML=`<div class="row between"><h2>Заявки на партнёрство</h2><button class="btn sec" onclick="partnerAdminLogout()">Выйти</button></div>${partnerAppRows.length?partnerAppRows.map((r,i)=>`<button class="partner-app-row" onclick="openPartnerApplicationAdmin(${i})"><strong>${esc(r.organization)}</strong><span>${esc(r.city)} · ${esc(r.category)}</span><span>${labels[r.status]||esc(r.status)}</span><small>${new Date(r.created_at).toLocaleString('ru-RU')}</small></button>`).join(''):'<p>Заявок пока нет.</p>'}`;
  } catch(e) { if(host.isConnected) host.innerHTML='<p>Не удалось загрузить заявки. Проверьте подключение и настройку сервиса.</p><button class="btn sec" onclick="loadPartnerApplicationsAdmin()">Повторить</button><button class="btn sec" onclick="partnerAdminLogout()">Выйти</button>'; }
}
async function partnerAdminLogin(event) { event.preventDefault(); const form=event.currentTarget, button=form.querySelector('button'), f=new FormData(form); button.disabled=true; try { const {error}=await partnerApplicationsClient().auth.signInWithPassword({email:String(f.get('email')).trim(),password:String(f.get('password'))}); if(error) throw error; await loadPartnerApplicationsAdmin(); } catch(e) { form.querySelector('.partner-application-error').textContent='Не удалось войти. Проверьте данные и попробуйте снова.'; button.disabled=false; } }
async function partnerAdminLogout() { try { await partnerApplicationsClient().auth.signOut(); } finally { partnerAppRows=[]; loadPartnerApplicationsAdmin(); } }
function openPartnerApplicationAdmin(i) { const r=partnerAppRows[i]; if(!r)return; openObjectSidebar(esc(r.organization), `<div class="p15-editor">${a17Facts([['Контактное лицо',r.contact_name],['Телефон',r.phone],['Почта',r.email],['Город',r.city],['Направление',r.category],['Подана',new Date(r.created_at).toLocaleString('ru-RU')]])}<h3>О компании</h3><p class="p15-pre">${esc(r.message||'Не указано')}</p><label class="field">Статус<select id="partner-app-status">${[['SUBMITTED','Новая'],['IN_PROGRESS','В работе'],['APPROVED','Одобрена'],['REJECTED','Отклонена']].map(([v,t])=>`<option value="${v}" ${v===r.status?'selected':''}>${t}</option>`).join('')}</select></label><label class="field">Комментарий администратора<textarea id="partner-app-note" rows="4" maxlength="2000">${esc(r.admin_note)}</textarea></label><p class="partner-application-error" role="alert"></p></div>${btn('Сохранить',`savePartnerApplicationAdmin(${i})`,'','check')}`); }
async function savePartnerApplicationAdmin(i) { const r=partnerAppRows[i]; if(!r)return; const error=document.querySelector('.partner-application-error'), status=get('partner-app-status'), note=get('partner-app-note').trim(); if(status==='REJECTED'&&!note){error.textContent='Укажите причину отклонения.';return;} const button=document.querySelector('.object-sidebar__footer .btn:not(.sec)'); if(button)button.disabled=true; try { const client=partnerApplicationsClient(), {data:{user},error:authError}=await client.auth.getUser(); if(authError||!user)throw authError||Error(); const result=await client.from('partner_applications').update({status,admin_note:note,updated_by:user.id,updated_at:new Date().toISOString()}).eq('id',r.id).select('id').single(); if(result.error)throw result.error; closeModal(); await loadPartnerApplicationsAdmin(); toast('Решение сохранено','success'); } catch(e){error.textContent='Не удалось сохранить решение. Попробуйте ещё раз.';if(button)button.disabled=false;} }
if (S.role === 'admin' && S.page === 'partners') render();
