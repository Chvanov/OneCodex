/* ONECODEX — общие скрипты всех страниц */
(function(){
  var YM=112188634;
  function goal(name){ if(typeof ym==='function') ym(YM,'reachGoal',name); }

  var year=document.getElementById('year');
  if(year) year.textContent=new Date().getFullYear();

  /* ---------- UTM-атрибуция ---------- */
  (function(){
    var KEY='onecodex_utm';
    function parseUrl(){
      var params=new URLSearchParams(location.search);
      var utm={
        source:params.get('utm_source')||'',
        medium:params.get('utm_medium')||'',
        campaign:params.get('utm_campaign')||'',
        content:params.get('utm_content')||''
      };
      if(utm.source||utm.medium||utm.campaign||utm.content){
        return utm;
      }
      // Если utm нет, определяем источник по рефереру
      var ref=location.referrer||document.referrer||'';
      if(ref){
        try{
          var u=new URL(ref);
          var host=u.hostname.toLowerCase();
          if(host.includes('t.me')||host.includes('telegram.me')) return {source:'telegram',medium:'referral',campaign:'direct',content:''};
          if(host.includes('spros.work')) return {source:'spros',medium:'referral',campaign:'direct',content:''};
          // Для прочих рефереров — домен как источник
          if(host){
            var domain=host.replace(/^www\./,'');
            return {source:domain,medium:'referral',campaign:'direct',content:''};
          }
        }catch(_){}
      }
      // Если ничего не определили — direct
      return {source:'direct',medium:'none',campaign:'direct',content:''};
    }
    try{
      var stored=sessionStorage.getItem(KEY);
      if(stored){
        var saved=JSON.parse(stored);
        if(saved.time&&Date.now()-saved.time<3600000){ // 1 час — сохраняем метку на сессию
          window.onecodex_utm=saved.data;
        }else{
          window.onecodex_utm=parseUrl();
          sessionStorage.setItem(KEY,JSON.stringify({time:Date.now(),data:window.onecodex_utm}));
        }
      }else{
        window.onecodex_utm=parseUrl();
        sessionStorage.setItem(KEY,JSON.stringify({time:Date.now(),data:window.onecodex_utm}));
      }
    }catch(_){
      window.onecodex_utm={source:'direct',medium:'none',campaign:'direct',content:''};
    }
  })();

  /* Мобильное меню */
  var burger=document.querySelector('.burger'), nav=document.querySelector('.navlinks');
  if(burger&&nav){
    burger.addEventListener('click',function(){
      var open=nav.classList.toggle('open');
      burger.setAttribute('aria-expanded',open);
      burger.textContent=open?'✕':'☰';
    });
    nav.addEventListener('click',function(e){
      if(e.target.closest('a')){nav.classList.remove('open');burger.setAttribute('aria-expanded','false');burger.textContent='☰';}
    });
  }

  /* Кнопка «Наверх» */
  var top=document.createElement('a');
  top.href='#';top.className='to-top';top.setAttribute('aria-label','Наверх');
  top.innerHTML='<span aria-hidden="true">↑</span><span>Наверх</span>';
  top.addEventListener('click',function(e){e.preventDefault();scrollTo({top:0,behavior:'smooth'});});
  document.body.appendChild(top);
  addEventListener('scroll',function(){top.classList.toggle('show',scrollY>700);},{passive:true});

  /* Cookie-баннер */
  var KEY='onecodex_cookie_ok', accepted=false;
  try{accepted=localStorage.getItem(KEY)==='1';}catch(_){}
  if(!accepted){
    var c=document.createElement('div');
    c.className='cookie';c.setAttribute('role','dialog');c.setAttribute('aria-label','Использование cookie');
    c.innerHTML='<p>Мы используем cookie и Яндекс.Метрику, чтобы сайт работал корректно и становился удобнее. Подробнее — в <a href="privacy.html">политике конфиденциальности</a>.</p><button type="button" class="btn">Принять</button>';
    document.body.appendChild(c);
    var setH=function(){document.documentElement.style.setProperty('--cookie-h',(c.hidden?0:c.offsetHeight+16)+'px');};
    setH();addEventListener('resize',setH);
    c.querySelector('button').addEventListener('click',function(){
      try{localStorage.setItem(KEY,'1');}catch(_){}
      c.hidden=true;setH();
    });
  }

  /* Подсказки у коротких пунктов на первом экране (тап на мобильных) */
  document.querySelectorAll('.chip').forEach(function(ch){
    ch.addEventListener('click',function(){
      var was=ch.classList.contains('open');
      document.querySelectorAll('.chip.open').forEach(function(x){x.classList.remove('open');});
      if(!was) ch.classList.add('open');
    });
  });
  document.addEventListener('click',function(e){
    if(!e.target.closest('.chip')) document.querySelectorAll('.chip.open').forEach(function(x){x.classList.remove('open');});
  });

  /* Переключатель версий первого экрана: ?hero=tech открывает техническую сразу (для A/B) */
  var hero=document.querySelector('.hero');
  var sw=document.querySelectorAll('.hero-switch button');
  function setHero(v){
    if(!hero) return;
    hero.classList.toggle('is-tech',v==='tech');
    sw.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.v===v);});
  }
  sw.forEach(function(b){b.addEventListener('click',function(){setHero(b.dataset.v);goal('hero_'+b.dataset.v);});});
  if(/[?&]hero=tech\b/.test(location.search)) setHero('tech');

  /* Карусель преимуществ */
  document.querySelectorAll('.carousel').forEach(function(car){
    var track=car.querySelector('.car-track'), prev=car.querySelector('[data-dir="-1"]'), next=car.querySelector('[data-dir="1"]');
    var counter=car.querySelector('.car-counter'), dots=car.querySelector('.car-dots'), items=track.children;
    // Счётчик слайдов
    if(counter){
      var currentEl=document.createElement('span');
      var totalEl=document.createElement('span');
      currentEl.className='current';
      totalEl.className='total';
      counter.appendChild(currentEl);
      counter.appendChild(totalEl);
    }
    // Ставим точки
    if(dots) for(var i=0;i<items.length;i++) dots.appendChild(document.createElement('i'));
    function step(){return items[0].getBoundingClientRect().width;}
    function updateUI(){
      var total=items.length;
      var max=track.scrollWidth-track.clientWidth;
      var current=Math.round(track.scrollLeft/step())+1;
      // Счётчик: текущий / всего (без битых символов)
      if(counter){currentEl.textContent=current; totalEl.textContent=total;}
      // Кнопки: disabled на краях
      if(prev) prev.disabled=track.scrollLeft<=1;
      if(next) next.disabled=track.scrollLeft>=max-1;
      // Доты: подсветка текущей
      if(dots){var idx=Math.round(track.scrollLeft/step());
        [].forEach.call(dots.children,function(d,j){d.classList.toggle('on',j===Math.min(idx,items.length-1));});}
    }
    // Обработчики кнопок
    [prev,next].forEach(function(b){ if(b) b.addEventListener('click',function(){
      track.scrollBy({left:step()*+b.dataset.dir,behavior:'smooth'});
    }); });
    // Свайп (touch)
    var touchStartX=0, touchStartY=0, isTouching=false;
    track.addEventListener('touchstart',function(e){
      isTouching=true;
      touchStartX=e.touches[0].clientX;
      touchStartY=e.touches[0].clientY;
    },{passive:true});
    track.addEventListener('touchmove',function(e){
      if(!isTouching) return;
      var dx=e.touches[0].clientX-touchStartX;
      var dy=e.touches[0].clientY-touchStartY;
      // Если движение в основном горизонтальное
      if(Math.abs(dx)>Math.abs(dy)){
        e.preventDefault();
        // Свайп без анимации — просто двигаем scroll
        track.scrollLeft+=dx;
        touchStartX=e.touches[0].clientX;
        updateUI();
      }
    },{passive:false});
    track.addEventListener('touchend',function(e){
      isTouching=false;
      // После свайпа плавно докручиваем до ближайшей карточки
      setTimeout(function(){
        var stepVal=step();
        var pos=track.scrollLeft;
        var target=Math.round(pos/stepVal)*stepVal;
        track.scrollTo({left:target,behavior:'smooth'});
        updateUI();
      },100);
    });
    // Обновление при скролле/resize
    track.addEventListener('scroll',updateUI,{passive:true});
    window.addEventListener('resize',updateUI);
    updateUI();
    // Скрыть элементы управления, если карточки помещаются
    if(track.scrollWidth <= track.clientWidth + 1) car.querySelector('.car-nav').style.display='none';
  });

  /* Вкладки кейсов */
  var tabs=document.querySelectorAll('.tab[data-filter]');
  tabs.forEach(function(t){
    t.addEventListener('click',function(){
      var f=t.dataset.filter;
      tabs.forEach(function(x){x.setAttribute('aria-selected',x===t);});
      document.querySelectorAll('.case[data-cat]').forEach(function(c){
        c.hidden=!(f==='all'||c.dataset.cat.split(' ').indexOf(f)>=0);
      });
    });
  });

  /* «Хочу так же» / «Хочу ещё лучше»: подставляем текст в форму */
  document.querySelectorAll('[data-want]').forEach(function(b){
    b.addEventListener('click',function(){
      goal('want_click');
      var msg=b.dataset.want;
      try{sessionStorage.setItem('onecodex_want',msg);}catch(_){}
      var ta=document.getElementById('message');
      if(ta&&!ta.value.trim()) ta.value=msg;
    });
  });
  var ta=document.getElementById('message');
  if(ta){ try{var saved=sessionStorage.getItem('onecodex_want'); if(saved&&!ta.value.trim()&&location.hash==='#contact'){ta.value=saved;} }catch(_){} }

  /* Цели Метрики */
  document.querySelectorAll('a[href^="tel:"]').forEach(function(a){a.addEventListener('click',function(){goal('phone_click');});});
  document.querySelectorAll('a[href*="t.me/"]').forEach(function(a){a.addEventListener('click',function(){goal('telegram_click');});});
  document.querySelectorAll('a[href^="service-"]').forEach(function(a){a.addEventListener('click',function(){goal('service_click');});});
  document.querySelectorAll('a[href^="case-"]').forEach(function(a){a.addEventListener('click',function(){goal('case_click');});});
  document.querySelectorAll('.case-live').forEach(function(a){a.addEventListener('click',function(){goal('case_live_click');});});

  /* ---------- Атрибуция ссылок на Telegram ---------- */
  (function(){
    if(!window.onecodex_utm) return;
    var utm=window.onecodex_utm;
    // Получаем UTM-параметры для ссылок, добавляя utm_source с указанием страницы
    var getUtmForLink=function(prefix){
      var utmParams=new URLSearchParams();
      utmParams.set('utm_source',prefix||'site_index');
      utmParams.set('utm_medium',utm.medium||'link');
      if(utm.campaign) utmParams.set('utm_campaign',utm.campaign);
      if(utm.content) utmParams.set('utm_content',utm.content);
      return utmParams.toString();
    };
    // Добавляем utm к всем ссылкам t.me на странице (если ещё нет utm_source)
    var pageId='index';
    if(document.body.classList.contains('service-page')) pageId='service';
    document.querySelectorAll('a[href^="https://t.me/"]').forEach(function(a){
      var href=a.getAttribute('href');
      if(href.indexOf('utm_source=')<0){
        var sep=href.indexOf('?')>=0?'&':'?';
        var utmStr=getUtmForLink('site_'+pageId);
        a.href=href+sep+utmStr;
      }
    });
  })();

  /* ---------- Атрибуция формы заявки ---------- */
  (function(){
    if(!window.onecodex_utm) return;
    var utm=window.onecodex_utm;
    var form=document.getElementById('contactForm');
    if(!form) return;

    // Создаём скрытые поля для UTM
    var createHiddenField=function(name,value){
      var input=document.createElement('input');
      input.type='hidden';
      input.name=name;
      input.value=value||'';
      return input;
    };

    // Обновляем поля при каждом открытии формы (если она ресетится)
    var updateFormFields=function(){
      // Удаляем старые поля, если есть
      ['source','utm_source','utm_medium','utm_campaign'].forEach(function(name){
        var el=form.querySelector('input[name="'+name+'"]');
        if(el) el.remove();
      });

      // Добавляем новые
      var sourceEl=createHiddenField('source',utm.source||'direct');
      var utmSourceEl=createHiddenField('utm_source',utm.source||'');
      var utmMediumEl=createHiddenField('utm_medium',utm.medium||'');
      var utmCampaignEl=createHiddenField('utm_campaign',utm.campaign||'');
      form.appendChild(sourceEl);
      form.appendChild(utmSourceEl);
      form.appendChild(utmMediumEl);
      form.appendChild(utmCampaignEl);

      // Добавляем метку в начало поля message (так как send.php не принимает utm-поля)
      var msgInput=document.getElementById('message');
      if(msgInput){
        var existing=msgInput.value;
        var utmInfo='';
        if(utm.source) utmInfo+='Источник: '+utm.source+'\n';
        if(utm.medium) utmInfo+='Канал: '+utm.medium+'\n';
        if(utm.campaign) utmInfo+='Кампания: '+utm.campaign+'\n';
        if(utmInfo){
          msgInput.value=utmInfo+'\n---\n'+existing;
        }
      }
    };

    // Вызываем сразу
    updateFormFields();

    // Обновляем при ресете формы (кнопка «Отправить ещё одну задачу»)
    var againBtn=document.getElementById('againBtn');
    if(againBtn){
      againBtn.addEventListener('click',function(){
        setTimeout(updateFormFields,0);
      });
    }
  /* ---------- Fallback при ошибке отправки формы ---------- */
  (function(){
    // Добавляем обработчик submit на формы с fallback-блоком
    document.addEventListener('DOMContentLoaded',function(){
      var forms=[document.getElementById('contactForm'),document.getElementById('lead-form-compact-form')].filter(Boolean);
      if(!forms.length) return;
      forms.forEach(function(form){

      var fallbackBlock=null;
      function getFallbackBlock(name,contact,message){
        if(fallbackBlock) return fallbackBlock;
        fallbackBlock=document.createElement('div');
        fallbackBlock.className='form-error-fallback';
        fallbackBlock.setAttribute('role','alert');
        fallbackBlock.setAttribute('aria-live','polite');
        // Подставляем данные в mailto
        var bodyText='Имя: '+name+'\nКонтакт: '+contact+'\nСообщение: '+message;
        fallbackBlock.innerHTML='<p>Сообщение не ушло. Напишите нам напрямую, ответим в течение рабочего дня</p><div class="error-links">'+
          '<a class="error-link" href="https://t.me/chvanov_ivan" target="_blank" rel="noopener">Написать в Telegram ↗</a>'+
          '<a class="error-link secondary" href="mailto:hello@onecodex.ru?subject='+encodeURIComponent('Заявка с сайта OneCodex')+
          '&body='+encodeURIComponent(bodyText)+'">hello@onecodex.ru</a></div>';
        document.body.appendChild(fallbackBlock);
        return fallbackBlock;
      }

      // Показать fallback-блок
      function showError(name,contact,message){
        var block=getFallbackBlock(name,contact,message);
        block.classList.add('visible');
        // Скрыть через 30 секунд
        setTimeout(function(){block.classList.remove('visible');},30000);
      }

      // Обработчик отправки формы
      form.addEventListener('submit',function(e){
        e.preventDefault();
        e.stopImmediatePropagation();
        var submitBtn=form.querySelector('button[type="submit"]')||form.querySelector('input[type="submit"]');
        if(submitBtn&&typeof submitBtn.disabled!=='undefined') submitBtn.disabled=true;

        var nameInput=form.querySelector('input[name="name"]'),
            contactInput=form.querySelector('input[name="contact"],input[name="email"],input[name="phone"]'),
            msgInput=form.querySelector('textarea[name="message"]');

        var name=nameInput?nameInput.value.trim():'',
            contact=contactInput?contactInput.value.trim():'',
            message=msgInput?msgInput.value.trim():'',
            utmSource=window.onecodex_utm?window.onecodex_utm.source:'direct',
            utmMedium=window.onecodex_utm?window.onecodex_utm.medium:'none',
            utmCampaign=window.onecodex_utm?window.onecodex_utm.campaign:'',
            utmContent=window.onecodex_utm?window.onecodex_utm.content:'';

        // Формируем данные для send.php (как в index.html)
        var fd=new FormData(form);
        // Добавляем ts (момент отправки) и honeypot
        fd.set('ts', Date.now());
        var hp = form.querySelector('input[name="hp_5f3d2a1b"]');
        fd.set('hp_5f3d2a1b', hp ? hp.value : '');
        // Добавляем utm-данные в message (как в updateFormFields)
        var utmInfo='Источник: '+utmSource+'\nКанал: '+utmMedium+'\n';
        if(utmCampaign) utmInfo+='Кампания: '+utmCampaign+'\n';
        if(utmContent) utmInfo+='Контент: '+utmContent+'\n';
        var fullMessage=utmInfo+'\n---\n'+message;
        fd.set('message',fullMessage);
        // Добавляем имя страницы (приоритет data-page, иначе определяем по referrer)
        var page=form.dataset.page || 'index';
        fd.set('page',page);

        // Отправляем fetch с таймаутом 15 секунд
        var controller=new AbortController();
        var timeoutId=setTimeout(function(){controller.abort();},15000);

        fetch('send.php',{method:'POST',body:fd,signal:controller.signal})
          .then(function(r){
            clearTimeout(timeoutId);
            if(!r.ok){ // не 2xx
              throw new Error('HTTP '+r.status+' '+r.statusText);
            }
            // Успех: показываем старое подтверждение и ставим цель
            if(submitBtn&&typeof submitBtn.disabled!=='undefined') submitBtn.disabled=false;
            if(typeof ym==='function') ym(112188634,'reachGoal','lead_form_success');
          })
          .catch(function(err){
            clearTimeout(timeoutId);
            // Ошибка: показываем fallback
            if(submitBtn&&typeof submitBtn.disabled!=='undefined') submitBtn.disabled=false;
            showError(name,contact,message);
          });
      });
    });
  })();

})();
