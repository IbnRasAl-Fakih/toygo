function openPartnerApplication() {
  openModal('Стать партнёром', `<div class="partner-application-content"><p>Расскажите о компании — администратор рассмотрит заявку.</p><form id="partner-application-form" onsubmit="submitPartnerApplication(event)">
  <label class="field">Название организации *<input name="organization" required minlength="2" maxlength="150" autocomplete="organization"></label>
  <label class="field">Контактное лицо *<input name="contact_name" required minlength="2" maxlength="100" autocomplete="name"></label>
  <label class="field">Телефон *<input name="phone" type="tel" required minlength="7" maxlength="30" pattern="[+0-9 \\(\\)\\-]{7,30}" autocomplete="tel"></label>
  <label class="field">Электронная почта *<input name="email" type="email" required maxlength="254" autocomplete="email"></label>
  <label class="field">Город *<input name="city" required minlength="2" maxlength="100" value="Алматы" autocomplete="address-level2"></label>
  <label class="field">Направление *<select name="category" required><option value="">Выберите направление</option><option>Банкетный зал</option><option>Агентство</option><option>Ведущий</option><option>Фото</option><option>Видео</option><option>Декор</option><option>Другое</option></select></label>
  <label class="field">О компании<textarea name="message" maxlength="2000" rows="3"></textarea></label>
  <label class="check"><input type="checkbox" required> Согласен на обработку контактных данных для рассмотрения заявки</label>
  <p class="partner-application-error" role="alert"></p></form></div><div class="partner-application-footer"><button type="submit" form="partner-application-form" class="btn">Отправить заявку</button></div>`, 'partner-application-modal');
}
async function submitPartnerApplication(event) {
  event.preventDefault(); const form=event.currentTarget, button=document.querySelector('[form=partner-application-form]'), error=form.querySelector('.partner-application-error');
  if (!form.reportValidity()) return;
  const f=new FormData(form), params={}; for (const key of ['organization','contact_name','phone','email','city','category','message']) params['p_'+key]=String(f.get(key)||'').trim();
  button.disabled=true; error.textContent='';
  try { const result=await toygoSupabase().rpc('submit_partner_application',params); if(result.error) throw result.error; closeModal(); openModal('Заявка отправлена','<p>Спасибо! Заявка передана на рассмотрение.</p>'); }
  catch(e) { error.textContent='Не удалось отправить заявку. Попробуйте ещё раз позже.'; button.disabled=false; }
}
