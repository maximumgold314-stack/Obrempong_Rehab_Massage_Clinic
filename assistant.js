/* ===================================================================
   Obrempong Rehab — site navigator assistant
   A lightweight, rule-based helper that lives in the browser (no
   server, no external AI call) so it works on a static GitHub Pages
   site. It answers common questions and points people to the right
   page or phone number. Unanswered questions are logged locally so
   the clinic can see what to add next — that's the "learning" loop.
=================================================================== */

(function () {
  const PAGES = {
    home: 'index.html',
    about: 'about.html',
    news: 'news.html',
    gallery: 'gallery.html',
    booking: 'https://maximumgold314-stack.github.io/Obrempong_Rehab_Massage_Clinic_Booking_Site/#booking',
  };

  // Each entry: keywords to match + a reply (HTML allowed for links).
  const KNOWLEDGE = [
    {
      id: 'greeting',
      keywords: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'],
      reply: `Hi! I can help you find your way around the site, and I can also go in depth on our treatments — how each one works, what to expect, and how to care for yourself afterward. What are you looking for?`,
    },
    {
      id: 'services',
      keywords: ['treatment', 'treatments', 'service', 'services', 'massage type', 'therapy', 'therapies', 'menu', 'what do you offer', 'what do you do'],
      reply: `We offer 8 treatment types: cupping, hot stone, stretching, vibration, Bonwire massage, Swedish massage, deep tissue and stroke rehab massage. See the full <a href="${PAGES.home}#services">treatment menu</a>.`,
    },
    {
      id: 'cupping',
      keywords: ['cupping'],
      reply: `Cupping is one of the treatments I get asked about most, so let's really unpack it.<br><br><strong>Why it works:</strong> the therapist places a cup on your skin and creates suction — either with heat or a pump — which lifts the top layers of tissue away from the muscle beneath. That negative pressure draws fresh, oxygen-rich blood into the area, flushes out stagnant fluid and metabolic waste, and gently separates fascia (the connective tissue wrapping your muscles) that can get stuck together after injury, poor posture, or repetitive strain. It's essentially the opposite of a deep-tissue stroke: instead of pressing down, we're pulling up, which many clients find gives relief in areas too tender for firm pressure.<br><br><strong>What a session looks like:</strong> the therapist selects cup size for the area, applies oil so the cups glide, and either leaves cups static for several minutes (static cupping) or slides them across the muscle (moving cupping) — you may see temporary circular marks afterward, which is normal and fades within days.<br><br><strong>To get the most from it:</strong> drink extra water afterward to help your lymphatic system clear what's been released, avoid very hot showers for a few hours since the skin is sensitised, and do a few gentle stretches that evening to keep the treated muscles from tightening back up. Ready to try it? <a href="${PAGES.booking}">book a session</a> and mention any areas of particular tightness.`,
    },
    {
      id: 'hotstone',
      keywords: ['hot stone', 'hotstone'],
      reply: `Hot stone therapy is a beautiful combination of thermotherapy and massage, and there's real physiology behind why it feels so good.<br><br><strong>Why it works:</strong> heat causes vasodilation — your blood vessels widen — which increases circulation to the area, delivers more oxygen and nutrients to fatigued muscle fibres, and helps flush out lactic acid buildup that contributes to that dull, achy stiffness. The warmth also relaxes the nervous system's grip on a muscle; when a muscle is in constant low-grade contraction (which is what "tension" usually is), heat signals the body it's safe to let go, so the therapist can then work more deeply with less resistance and less discomfort for you.<br><br><strong>Step by step:</strong> smooth basalt stones are heated to a safe, controlled temperature, then used both as a massage tool — gliding along major muscle groups like the back, shoulders, and calves — and placed at rest along the spine or in the palms to hold sustained warmth while other areas are worked.<br><br><strong>To extend the benefit:</strong> stay well hydrated for the rest of the day (heat plus massage moves a lot of fluid through your system), and avoid vigorous exercise for a few hours so those newly relaxed muscles aren't immediately asked to contract hard again. Slow, deep breathing during the session also helps — it keeps your nervous system in the parasympathetic "rest and digest" state the heat is trying to create. <a href="${PAGES.booking}">Book hot stone therapy here</a>.`,
    },
    {
      id: 'strokerehab',
      keywords: ['stroke', 'rehab massage', 'mobility', 'paralysis'],
      reply: `Stroke rehabilitation massage is specialised, and I want to explain the reasoning so you feel confident about what to expect.<br><br><strong>Why it matters:</strong> after a stroke, muscles on the affected side often develop spasticity (excessive, involuntary tightness) or, conversely, weakness and reduced tone. Targeted massage helps in two ways: for spastic muscles, slow, sustained pressure and gentle stretching can reduce the nerve's overactive signalling and improve range of motion; for weakened muscles, light stimulating strokes increase blood flow and sensory feedback, which supports the brain's ongoing rewiring process (neuroplasticity) as it relearns movement patterns.<br><br><strong>What a session involves:</strong> the therapist will typically start with a gentle assessment of tone and range of motion, use passive stretching to guide joints through their available movement, apply massage strokes matched to whether tone is high or low in a given limb, and often incorporate breathing cues to help you relax through tight or difficult areas.<br><br><strong>Between sessions:</strong> gentle daily range-of-motion exercises (even just a few minutes, guided by your physiotherapist or our team) help maintain what's gained in each session, and staying hydrated supports healthy tissue and nerve function generally. Please mention your specific condition, affected side, and any medical guidance you've received when you book, so we can tailor the session appropriately — <a href="${PAGES.booking}">book here</a> or call <a href="tel:+233277677814">027 767 7814</a> to discuss first.`,
    },
    {
      id: 'deeptissue',
      keywords: ['deep tissue', 'knots', 'chronic pain'],
      reply: `Let's talk about muscle knots and deep tissue work, because understanding the "why" makes the treatment far less intimidating.<br><br><strong>Why knots form:</strong> a "knot," clinically called a myofascial trigger point, is a small area where muscle fibres have contracted and gotten stuck in that shortened state — often from overuse, poor posture, dehydration, stress, or an old injury that never fully released. That contracted knot restricts local blood flow, which starves the area of oxygen and lets metabolic waste build up, and that irritation is exactly what you feel as a tender, tight lump.<br><br><strong>Why deep tissue helps:</strong> firm, sustained pressure applied slowly along the muscle fibre — sometimes combined with cross-fibre friction — mechanically encourages that contracted tissue to lengthen and release, while also flushing fresh blood through the area once the pressure eases. It's slower and more focused than a relaxation massage, working through layers rather than just gliding over the surface.<br><br><strong>Step by step in a session:</strong> the therapist warms the area first with lighter strokes so the tissue isn't shocked by immediate deep pressure, then works gradually deeper into the knot using thumbs, forearms, or elbows, pausing on the tightest points and asking you to breathe slowly — exhaling as pressure increases helps your nervous system tolerate it more comfortably.<br><br><strong>Aftercare matters here more than almost anywhere else:</strong> drink plenty of water over the next 24 hours to help clear the waste products released from the tissue, do gentle stretching of the treated muscle that evening, and don't be alarmed by mild soreness the next day — it's similar to post-exercise soreness and usually settles within a day or two. If pain is sharp or lasts much longer than that, let us know. <a href="${PAGES.booking}">Book a deep tissue session</a> and tell the therapist exactly where it's tightest.`,
    },
    {
      id: 'swedish',
      keywords: ['swedish'],
      reply: `Swedish massage is often called "classic" massage, and while it feels simple, there's solid physiology behind why it's so effective for everyday stress.<br><br><strong>Why it works:</strong> long, flowing strokes (effleurage) move in the direction of venous blood flow — back toward the heart — which mechanically assists circulation and helps the lymphatic system clear excess fluid and waste. This combination of rhythmic pressure and gentle kneading (petrissage) also stimulates the vagus nerve, shifting your body out of the stress-driven "fight or flight" state and into "rest and digest," which is why people often leave feeling calm rather than just physically looser.<br><br><strong>What to expect:</strong> the session typically moves in a set sequence — back, legs, arms, neck and shoulders — using a blend of long gliding strokes, kneading, and light circular friction, with pressure adjusted to your comfort throughout.<br><br><strong>To extend the calming effect:</strong> pair it with slow diaphragmatic breathing during the session (breathe in for four counts, out for six — the longer exhale reinforces that relaxation response), and afterward avoid rushing straight into a stressful task if you can help it; even ten quiet minutes lets the nervous system settle fully. Staying hydrated afterward supports the circulation boost you just received. <a href="${PAGES.booking}">Book a Swedish massage</a> whenever everyday tension needs easing.`,
    },
    {
      id: 'bonwire',
      keywords: ['bonwire'],
      reply: `Bonwire massage is our signature technique, named for the tradition it draws from, and it's worth explaining what makes it different from imported styles.<br><br><strong>Why it works:</strong> it blends rhythmic, full-body kneading with rocking and stretching movements passed down through Ghanaian bodywork tradition. The rhythmic component matters physiologically — a steady, predictable rhythm helps entrain your nervous system into a relaxed state faster than irregular pressure would, while the broader, full-body strokes encourage circulation and lymphatic drainage across large muscle groups rather than isolating one small area.<br><br><strong>What a session feels like:</strong> expect long, connected movements that flow from one region of the body to the next rather than stopping and starting, often combined with gentle joint mobilisation and stretching woven directly into the massage strokes.<br><br><strong>To get the most from it:</strong> come well hydrated, wear comfortable clothing you can move in, and try to breathe slowly and evenly throughout — the rhythm of the massage and the rhythm of your breath working together is really the heart of this technique. <a href="${PAGES.booking}">Book a Bonwire massage session</a> to experience it for yourself.`,
    },
    {
      id: 'muscleknots',
      keywords: ['knot', 'trigger point', 'tight muscle', 'tight muscles', 'why do my muscles', 'muscle tension'],
      reply: `Great question — understanding why muscles tighten up in the first place makes it much easier to prevent and treat.<br><br><strong>The physiology:</strong> a muscle "knot" (trigger point) forms when a small bundle of muscle fibres contracts and fails to release, usually from sustained poor posture, repetitive movement, dehydration, stress, or guarding around an old injury. That locked-up bundle compresses the tiny blood vessels running through it, cutting off local circulation. Less blood flow means less oxygen and a buildup of metabolic waste, and that irritation is what you feel as tenderness or a hard little lump under the skin.<br><br><strong>How massage resolves it:</strong> sustained, gradually deepening pressure mechanically encourages the contracted fibres to lengthen, while the pressure-then-release cycle flushes fresh blood through the area once it's released — think of it as re-opening a kinked hose.<br><br><strong>What you can do between sessions:</strong> stay well hydrated (dehydrated muscle tissue is stiffer and more prone to knotting), move regularly if you sit for long periods, and gently stretch the affected area daily — holding each stretch for 20–30 seconds while breathing slowly, never bouncing. If a knot is persistent or painful, a deep tissue or cupping session can target it directly — <a href="${PAGES.booking}">book here</a>.`,
    },
    {
      id: 'soreness',
      keywords: ['sore after', 'sore the next day', 'why am i sore', 'massage hurt', 'pain after massage'],
      reply: `It's completely normal to feel a bit sore after a firmer massage, and there's a good physiological reason for it.<br><br><strong>Why it happens:</strong> deep or firm techniques mechanically break up tight, contracted tissue and stimulate a fresh flush of blood into the area — similar to what happens in your muscles after a hard workout. That process releases metabolic waste that had been trapped in the tissue, and until your lymphatic system clears it fully (usually 24–48 hours), you may feel tender or mildly achy, especially in areas that were particularly tight beforehand.<br><br><strong>What helps:</strong> drink extra water in the hours after your session — this is genuinely the single most effective thing you can do, since water helps your lymphatic system flush that released waste efficiently. A warm (not scalding) shower or bath can ease residual tenderness, and gentle stretching of the treated area that evening keeps it from tightening straight back up. Light movement the next day, like a short walk, also helps circulation continue clearing things along.<br><br><strong>When to be concerned:</strong> mild soreness that fades within a couple of days is expected. Sharp pain, swelling, or soreness that worsens rather than improves is not — please call us at <a href="tel:+233277677814">027 767 7814</a> if that happens so we can advise you properly.`,
    },
    {
      id: 'hydration',
      keywords: ['hydration', 'water after massage', 'drink water', 'hydrate'],
      reply: `Hydration is one of the most underrated parts of getting real, lasting value from a massage, so I'm glad you asked.<br><br><strong>Why it matters physiologically:</strong> massage — especially cupping, deep tissue, and hot stone work — mobilises fluid and metabolic waste that's been sitting stagnant in tight tissue. Your lymphatic system is responsible for clearing that waste, and lymph flow depends heavily on adequate hydration; when you're dehydrated, that clearance slows down, which is part of why under-hydrated clients tend to feel more soreness and stiffness after a firm treatment.<br><br><strong>Practical guidance:</strong> aim to drink water steadily in the hours before and after your session rather than one large glass right before you lie down — a good general target is an extra 500ml to 1 litre of water over the course of the day around your appointment, adjusted for your body size and the weather here in Takoradi. Herbal tea and water-rich foods like fruit count too. Try to go easy on caffeine and alcohol on treatment days, since both work against the rehydration your tissues need.<br><br>Pairing good hydration with gentle stretching and slow breathing after your session rounds out the recovery process nicely.`,
    },
    {
      id: 'stretching',
      keywords: ['stretch', 'stretching', 'flexibility', 'range of motion'],
      reply: `Stretching is the perfect complement to massage — they work on the same tissue through slightly different mechanisms, so together they're more effective than either alone.<br><br><strong>Why it helps:</strong> massage releases short-term tightness and improves circulation, but stretching trains the muscle and its surrounding fascia to hold that new, longer resting length over time. Without it, muscles that have been chronically tight tend to gradually shorten back toward their old pattern within days.<br><br><strong>How to do it well:</strong> stretch gently, never to the point of sharp pain — you're looking for a comfortable pulling sensation. Hold each stretch for 20–30 seconds, breathing slowly and evenly the whole time (holding your breath makes the muscle guard rather than release). Never bounce; a slow, sustained hold allows the muscle spindle reflex to relax rather than trigger a protective contraction.<br><br><strong>Timing:</strong> the evening of your massage and the following morning are ideal times to gently stretch the areas that were worked, since the tissue is more pliable and you're reinforcing the improved range of motion while it's fresh. If you'd like, mention your specific tightness when you <a href="${PAGES.booking}">book your next session</a> and the therapist can show you a couple of targeted stretches for that area.`,
    },
    {
      id: 'breathing',
      keywords: ['breathing', 'breathe during massage', 'breath work'],
      reply: `Breathing might seem like a small detail, but it genuinely changes how effective a massage feels and how well your body responds.<br><br><strong>Why it matters:</strong> when a muscle is being worked firmly, your nervous system's natural instinct is to tense up and guard against the pressure — which is counterproductive, since a guarded muscle is harder to release. Slow, deep breathing activates your parasympathetic nervous system (the "rest and digest" branch), which signals your body that it's safe, allowing the muscle to actually let go under the therapist's hands rather than fight against it.<br><br><strong>How to do it during a session:</strong> breathe slowly through your nose into your belly rather than your chest, and specifically exhale slowly as the therapist applies deeper pressure into a tight or tender spot — that exhale is when most people feel the release happen. Avoid holding your breath, which is a common unconscious reaction to discomfort but tends to increase how intense the pressure feels.<br><br>This same slow-breathing technique is worth using generally — a few minutes of it daily helps keep baseline muscle tension lower between sessions, which is part of a holistic approach to staying loose and pain-free.`,
    },
    {
      id: 'hours',
      keywords: ['hour', 'hours', 'open', 'closing', 'closed', 'time do you open', 'time do you close'],
      reply: `We're open 7 days a week. Walk-ins are welcome when a therapist is free, but calling ahead — especially around midday — gets you the surest time. Call <a href="tel:+233277677814">027 767 7814</a> to confirm.`,
    },
    {
      id: 'location',
      keywords: ['where', 'location', 'address', 'directions', 'find you', 'takoradi'],
      reply: `We're adjacent to Jemima Hospital on E Akufo-Addo Rd, Takoradi. See the map on our <a href="${PAGES.booking.split('#')[0]}#location">location section</a>.`,
    },
    {
      id: 'contact',
      keywords: ['phone', 'call', 'number', 'contact', 'whatsapp'],
      reply: `You can reach the clinic on <a href="tel:+233277677814">027 767 7814</a> or <a href="tel:+233548091685">054 809 1685</a>.`,
    },
    {
      id: 'booking',
      keywords: ['book', 'appointment', 'schedule', 'reserve', 'reservation'],
      reply: `You can request an appointment here: <a href="${PAGES.booking}">Book a session</a>. It sends a request and our team confirms by phone — for same-day slots, calling directly is fastest.`,
    },
    {
      id: 'vision',
      keywords: ['vision', 'aim', 'aims', 'goal', 'goals', 'mission', 'about you', 'who are you'],
      reply: `Our aims, goals and vision are on the <a href="${PAGES.about}">Aims, Goals &amp; Vision page</a> — the short version: rehab-focused, tradition-rooted care for Sekondi-Takoradi.`,
    },
    {
      id: 'news',
      keywords: ['news', 'update', 'updates', 'tiktok', 'youtube', 'facebook', 'social media', 'follow'],
      reply: `Our latest updates and social links (TikTok, YouTube, Facebook) are on the <a href="${PAGES.news}">News &amp; Updates page</a>.`,
    },
    {
      id: 'gallery',
      keywords: ['photo', 'photos', 'picture', 'pictures', 'video', 'videos', 'gallery', 'images'],
      reply: `Photos and videos from the clinic live on the <a href="${PAGES.gallery}">Photos &amp; Videos page</a>.`,
    },
    {
      id: 'reviews',
      keywords: ['review', 'reviews', 'rating', 'google'],
      reply: `We're rated 4.9★ from 16 Google reviews. <a href="https://www.google.com/search?q=obrempong+rehab+massage+clinic" target="_blank" rel="noopener">Read them here</a>.`,
    },
    {
      id: 'price',
      keywords: ['price', 'prices', 'cost', 'how much', 'fee', 'fees'],
      reply: `Pricing depends on the treatment and session length, so the clinic can quote you accurately — call <a href="tel:+233277677814">027 767 7814</a> and ask for the treatment you're interested in.`,
    },
    {
      id: 'thanks',
      keywords: ['thank', 'thanks', 'thank you'],
      reply: `You're welcome! Anything else I can help you find?`,
    },
  ];

  const SUGGESTIONS = ['Why do muscles get knots?', 'What does cupping do?', 'Book an appointment', 'Hours', 'Sore after massage?'];

  const STORAGE_UNANSWERED = 'assistant:unanswered';

  function findReply(text) {
    const t = text.toLowerCase();
    let best = null;
    let bestScore = 0;
    KNOWLEDGE.forEach((entry) => {
      entry.keywords.forEach((kw) => {
        if (t.includes(kw) && kw.length > bestScore) {
          best = entry;
          bestScore = kw.length;
        }
      });
    });
    if (best) return best.reply;

    // log what we couldn't answer, so the clinic can extend the knowledge base
    try {
      const log = JSON.parse(localStorage.getItem(STORAGE_UNANSWERED) || '[]');
      log.unshift({ text, at: new Date().toISOString() });
      localStorage.setItem(STORAGE_UNANSWERED, JSON.stringify(log.slice(0, 50)));
    } catch (e) { /* storage unavailable, skip logging */ }

    return `I'm not sure about that one yet — the clinic team can help directly. Call <a href="tel:+233277677814">027 767 7814</a>, or try asking about treatments, hours, location or booking.`;
  }

  function buildWidget() {
    const toggle = document.createElement('button');
    toggle.className = 'assist-toggle';
    toggle.setAttribute('aria-label', 'Open site helper');
    toggle.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3C7 3 3 6.6 3 11c0 2.4 1.2 4.5 3.1 6L5 21l4.3-1.5c.9.2 1.8.3 2.7.3 5 0 9-3.6 9-8S17 3 12 3Z" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

    const panel = document.createElement('div');
    panel.className = 'assist-panel';
    panel.innerHTML = `
      <div class="assist-head">
        <div>
          <strong>Obrempong Rehab helper</strong>
          <span>Ask about treatments, hours, booking &amp; more</span>
        </div>
        <button class="assist-close" aria-label="Close">✕</button>
      </div>
      <div class="assist-messages"></div>
      <div class="assist-suggestions"></div>
      <form class="assist-form">
        <input type="text" placeholder="Ask a question…" aria-label="Ask a question" autocomplete="off">
        <button type="submit" aria-label="Send">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h16M13 5l7 7-7 7" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      </form>
    `;

    document.body.appendChild(toggle);
    document.body.appendChild(panel);

    const messages = panel.querySelector('.assist-messages');
    const suggestionsBar = panel.querySelector('.assist-suggestions');
    const form = panel.querySelector('.assist-form');
    const input = form.querySelector('input');

    function addMessage(text, who) {
      const div = document.createElement('div');
      div.className = 'assist-msg ' + who;
      div.innerHTML = text;
      messages.appendChild(div);
      messages.scrollTop = messages.scrollHeight;
    }

    function renderSuggestions() {
      suggestionsBar.innerHTML = '';
      SUGGESTIONS.forEach((s) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'assist-chip';
        chip.textContent = s;
        chip.addEventListener('click', () => handleUserText(s));
        suggestionsBar.appendChild(chip);
      });
    }

    let awaitingPasscode = false;
    let adminModeActive = false;

    function handleUserText(text) {
      if (!text.trim()) return;
      addMessage(text, 'user');
      input.value = '';

      const trimmedLower = text.trim().toLowerCase();

      // Step 1: already inside admin mode — treat this as a command
      if (adminModeActive) {
        const cmdLower = text.trim().toLowerCase();

        if (cmdLower === 'editing mode' || cmdLower === 'enter editing mode' || cmdLower === 'start editing mode') {
          if (window.EditMode) window.EditMode.enter();
          setTimeout(() => addMessage(`Editing mode is on — and it'll stay on as you click to other pages, too. Every piece of text on the page is now clickable: headings, paragraphs, list items, links — click any of them to change the wording or its color right there. (News posts, gallery items, and announcements are edited through their own commands instead, since those are regenerated dynamically.) Click "Done" on the badge at the top (or type "exit editing mode") when you're finished.`, 'bot'), 260);
          return;
        }
        if (cmdLower === 'exit editing mode' || cmdLower === 'stop editing mode') {
          if (window.EditMode) window.EditMode.exit();
          setTimeout(() => addMessage(`Editing mode is off. Still in admin mode generally — say "exit admin" to leave that too.`, 'bot'), 260);
          return;
        }

        const result = window.Admin ? window.Admin.runCommand(text) : '__UNRECOGNISED__';
        if (result === '__EXIT__') {
          adminModeActive = false;
          if (window.EditMode) window.EditMode.exit();
          setTimeout(() => addMessage(`Exited admin mode. Back to normal — ask me anything else!`, 'bot'), 260);
        } else if (result === '__UNRECOGNISED__') {
          setTimeout(() => addMessage(`I didn't recognise that command. Try things like:<br>• <em>change hours to 8am–6pm daily</em><br>• <em>change phone to 0277677814</em><br>• <em>change address to ...</em><br>• <em>change tagline to ...</em> / <em>change intro to ...</em><br>• <em>change vision to ...</em><br>• <em>change cupping description to ...</em> (treatments: cupping, hot stone, stretching, vibration, bonwire, swedish, deep tissue, stroke rehab)<br>• <em>change primary color to #1F5C3E</em> (primary, accent, background, or text)<br>• <em>change heading font to Playfair Display</em> / <em>change body font to Inter</em><br>• <em>add announcement: Title | Body text</em><br>• <em>add gallery photo: https://... | Caption</em><br>• <em>add gallery video: https://... | Caption</em><br>• <em>add social link: tiktok | Title | https://... | Description</em><br>• <em>remove social link: tiktok 1</em><br>• <em>list social links tiktok</em><br>• <em>list changes</em>, <em>reset changes</em>, <em>exit admin</em><br><br>Adding whole new pages or restructuring layout isn't something I can do through chat — ask Claude directly in the conversation for that.`, 'bot'), 260);
        } else {
          setTimeout(() => addMessage(result + ` <br><span style="opacity:.7;font-size:.8em;">(This applies live on this browser. Say "exit admin" when you're done.)</span>`, 'bot'), 260);
        }
        return;
      }

      // Step 2: waiting for a passcode after "activate admin"
      if (awaitingPasscode) {
        awaitingPasscode = false;
        if (window.Admin && window.Admin.unlock(text.trim())) {
          adminModeActive = true;
          setTimeout(() => addMessage(`Unlocked. You're in admin mode now — just tell me what to change, for example:<br>• <em>change hours to 8am–6pm daily</em><br>• <em>change phone to 0277677814</em><br>• <em>add announcement: Title | Body text</em><br>• <em>add gallery photo: https://... | Caption</em><br>• <em>add social link: tiktok | Title | https://... | Description</em><br>• or type <em>editing mode</em> to click directly on the page and edit text/color visually<br>Say <em>exit admin</em> when you're finished.`, 'bot'), 260);
        } else {
          setTimeout(() => addMessage(`That code isn't right. Say "activate admin" to try again.`, 'bot'), 260);
        }
        return;
      }

      // Step 3: trigger phrase
      if (trimmedLower === 'activate admin') {
        if (window.Admin && window.Admin.isUnlocked()) {
          adminModeActive = true;
          setTimeout(() => addMessage(`You're already unlocked on this browser — admin mode is on. Tell me what to change, or say "list changes" / "exit admin".`, 'bot'), 260);
        } else {
          awaitingPasscode = true;
          setTimeout(() => addMessage(`Enter the posting/admin passcode to continue.`, 'bot'), 260);
        }
        return;
      }

      const reply = findReply(text);
      setTimeout(() => addMessage(reply, 'bot'), 260);
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      handleUserText(input.value);
    });

    toggle.addEventListener('click', () => {
      panel.classList.add('open');
      if (!messages.childElementCount) {
        addMessage(`Hi! I'm the Obrempong Rehab site helper. Ask me about treatments, hours, location, booking — or go deeper and ask "why" questions about muscle knots, soreness, hydration, stretching or breathing. Tap a suggestion below to try it out.`, 'bot');
        renderSuggestions();
      }
      input.focus();
    });

    panel.querySelector('.assist-close').addEventListener('click', () => {
      panel.classList.remove('open');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildWidget);
  } else {
    buildWidget();
  }
})();
