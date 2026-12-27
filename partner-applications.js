function openPartnerApplication() {
  openModal('Стать партнёром', `<div class="partner-application-content"><p>Расскажите о компании — администратор рассмотрит заявку.</p><form id="partner-application-form" onsubmit="submitPartnerApplication(event)" novalidate>
  ${field("Название организации *", '<input name="organization" required minlength="2" maxlength="150" autocomplete="organization">')}
  ${field("Контактное лицо *", '<input name="contact_name" required minlength="2" maxlength="100" autocomplete="name">')}
  ${field("Телефон *", '<input name="phone" type="tel" required minlength="7" maxlength="30" pattern="[+0-9 \\(\\)\\-]{7,30}" autocomplete="tel">')}
  ${field("Электронная почта *", '<input name="email" type="email" required maxlength="254" autocomplete="email">')}
  ${field("Город *", '<input name="city" required minlength="2" maxlength="100" value="Алматы" autocomplete="address-level2">')}
  ${field("Направление *", '<select name="category" required><option value="">Выберите направление</option><option>Банкетный зал</option><option>Агентство</option><option>Ведущий</option><option>Фото</option><option>Видео</option><option>Декор</option><option>Другое</option></select>')}
  <label class="field">О компании<textarea name="message" maxlength="2000" rows="3"></textarea></label>
  <label class="check"><input name="consent" type="checkbox" required> Согласен на обработку контактных данных для рассмотрения заявки</label>
  <p class="partner-application-error" role="alert"></p></form></div><div class="partner-application-footer"><button type="submit" form="partner-application-form" class="btn">Отправить заявку</button></div>`, 'partner-application-modal');
}
const partnerApplicationErrors = {
  organization: 'Укажите название организации', contact_name: 'Укажите контактное лицо', phone: 'Укажите корректный телефон',
  email: 'Укажите корректную почту', city: 'Укажите город', category: 'Выберите направление', consent: 'Подтвердите согласие',
};
async function submitPartnerApplication(event) {
  event.preventDefault(); const form=event.currentTarget, button=document.querySelector('[form=partner-application-form]'), error=form.querySelector('.partner-application-error');
  if (!formValid(() => Object.entries(partnerApplicationErrors).map(([name, text]) => {
    const el=form.elements[name];
    return [!el.validity.valid || !el.value.trim(), el, text];
  }))) return;
  const f=new FormData(form), params={}; for (const key of ['organization','contact_name','phone','email','city','category','message']) params['p_'+key]=String(f.get(key)||'').trim();
  button.disabled=true; error.textContent='';
  try { const result=await toygoSupabase().rpc('submit_partner_application',params); if(result.error) throw result.error; closeModal(); openModal('Заявка отправлена','<p>Спасибо! Заявка передана на рассмотрение.</p>'); }
  catch(e) { error.textContent='Не удалось отправить заявку. Попробуйте ещё раз позже.'; button.disabled=false; }
}
