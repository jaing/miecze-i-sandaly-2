/* Logika gry Miecze i Sandały II: Kreator, Miasto, Sklepy, Turnieje i Walka Turowa */
(function () {
  const D = window.GAME_DATA;

  // Fallback dla closedby="any" na starszych przeglądarkach (wg Modern Web Guidance)
  if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
      dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e, dialog)) dialog.close(); });
    }
  }

  const state = {
    screen: 'creator', // 'creator' | 'town' | 'arena'
    townTab: 'arena',
    weaponSubTab: 'melee',
    armorSubTab: 'chest',
    magicSubTab: 'potions',
    creatorPoints: 9,
    skinIdx: 1,
    hairIdx: 0,
    beardIdx: 2,
    hairColIdx: 0,
    hero: {
      name: 'Maksymus',
      level: 1,
      xp: 0,
      nextXp: 100,
      skillPoints: 0,
      gold: 250,
      wins: 0,
      tournamentUnlocked: 1,
      activeTournament: null, // { id, round, totalRounds }
      skin: 'sand',
      hair: 'mohawk',
      beard: 'gladiator',
      hairColor: 'black',
      stats: { str: 2, agi: 2, atk: 2, def: 2, vit: 2, cha: 1, sta: 2, mag: 1 },
      melee: 'rusty_dagger',
      ranged: 'none',
      ownedMelee: ['rusty_dagger'],
      ownedRanged: ['none'],
      armor: {
        boots: 'rag_sandals',
        chest: 'prison_tunic',
        helm: 'no_helmet',
        shoulders: 'no_shoulders',
        shield: 'no_shield'
      },
      ownedArmor: ['rag_sandals', 'prison_tunic', 'no_helmet', 'no_shoulders', 'no_shield'],
      spells: [],
      potions: { hp_potion: 1, sta_potion: 1, mana_potion: 0 }
    },
    duelOpponents: [],
    combat: null
  };

  // --- FUNKCJE POMOCNICZE OBLICZEŃ ---
  function calcMaxHp(stats, level) {
    return 55 + stats.vit * 18 + (level - 1) * 8;
  }

  function calcMaxSta(stats) {
    return 45 + stats.sta * 14;
  }

  function calcMaxMana(stats) {
    return 10 + stats.mag * 14;
  }

  function calcTotalArmor(armorIds) {
    let sum = 0;
    let defBonus = 0;
    Object.values(armorIds).forEach((id) => {
      const item = D.ARMOR_ITEMS.find((a) => a.id === id);
      if (item) {
        sum += item.armor;
        defBonus += item.defBonus || 0;
      }
    });
    return { armor: sum, defBonus };
  }

  function getDiscountedPrice(basePrice) {
    if (basePrice <= 0) return 0;
    const discount = Math.min(0.3, (state.hero.stats.cha - 1) * 0.02);
    return Math.max(10, Math.round(basePrice * (1 - discount)));
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  // --- PRZEŁĄCZANIE EKRANÓW ---
  function setScreen(name) {
    state.screen = name;
    document.getElementById('screen-creator').hidden = name !== 'creator';
    document.getElementById('screen-town').hidden = name !== 'town';
    document.getElementById('screen-arena').hidden = name !== 'arena';

    const summary = document.getElementById('hero-summary');
    summary.hidden = name === 'creator';

    const locMap = {
      creator: 'Kuźnia Bohaterów',
      town: 'Miasto Doomtrek',
      arena: 'Koloseum Imperium'
    };
    document.getElementById('header-location').textContent = locMap[name] || '';
    updateHeaderHud();
  }

  function updateHeaderHud() {
    const h = state.hero;
    document.getElementById('hud-name').textContent = h.name;
    document.getElementById('hud-level').textContent = `Poz. ${h.level}`;
    document.getElementById('hud-gold').textContent = `🪙 ${h.gold} zł`;

    const badge = document.getElementById('unspent-badge');
    if (badge) {
      badge.hidden = h.skillPoints <= 0;
      badge.textContent = String(h.skillPoints);
    }

    const xpFill = document.getElementById('town-xp-fill');
    const xpTxt = document.getElementById('town-xp-text');
    if (xpFill && xpTxt) {
      const pct = clamp((h.xp / h.nextXp) * 100, 0, 100);
      xpFill.style.inlineSize = `${pct}%`;
      xpTxt.textContent = `PD: ${h.xp} / ${h.nextXp}`;
    }
  }

  // --- EKRAN 1: KREATOR GLADIATORA ---
  function syncCreatorAppearance() {
    state.hero.skin = D.SKIN_TONES[state.skinIdx].id;
    state.hero.hair = D.HAIR_STYLES[state.hairIdx].id;
    state.hero.beard = D.BEARD_STYLES[state.beardIdx].id;
    state.hero.hairColor = D.HAIR_COLORS[state.hairColIdx].id;

    document.getElementById('skin-label').textContent = D.SKIN_TONES[state.skinIdx].name;
    document.getElementById('hair-label').textContent = D.HAIR_STYLES[state.hairIdx].name;
    document.getElementById('beard-label').textContent = D.BEARD_STYLES[state.beardIdx].name;
    document.getElementById('hcol-label').textContent = D.HAIR_COLORS[state.hairColIdx].name;
  }

  function renderCreatorStats() {
    const container = document.getElementById('creator-stats-list');
    document.getElementById('creator-points').textContent = String(state.creatorPoints);
    container.innerHTML = '';

    D.STATS.forEach((st) => {
      const val = state.hero.stats[st.key];
      const row = document.createElement('div');
      row.className = 'stat-row';
      row.innerHTML = `
        <div class="stat-label-box">
          <strong>${st.name}</strong>
          <small>${st.desc}</small>
        </div>
        <div class="stat-controls">
          <button type="button" class="stat-btn minus" data-stat="${st.key}" data-dir="-1" aria-label="Zmniejsz ${st.name}" ${val <= 1 ? 'disabled' : ''}>−</button>
          <span class="stat-val">${val}</span>
          <button type="button" class="stat-btn plus" data-stat="${st.key}" data-dir="1" aria-label="Zwiększ ${st.name}" ${state.creatorPoints <= 0 ? 'disabled' : ''}>+</button>
        </div>
      `;
      container.appendChild(row);
    });

    container.querySelectorAll('button[data-stat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.stat;
        const dir = Number(btn.dataset.dir);
        if (dir === 1 && state.creatorPoints > 0) {
          state.hero.stats[key] += 1;
          state.creatorPoints -= 1;
          window.SFX.click();
        } else if (dir === -1 && state.hero.stats[key] > 1) {
          state.hero.stats[key] -= 1;
          state.creatorPoints += 1;
          window.SFX.click();
        }
        const stInfo = D.STATS.find((s) => s.key === key);
        if (stInfo) {
          document.getElementById('stat-hint-text').textContent = `${stInfo.name}: ${stInfo.desc}`;
        }
        renderCreatorStats();
      });
    });
  }

  function randomizeHero() {
    window.SFX.click();
    const randName = D.RANDOM_NAMES[Math.floor(Math.random() * D.RANDOM_NAMES.length)].trim();
    document.getElementById('input-hero-name').value = randName;
    state.hero.name = randName;

    state.skinIdx = Math.floor(Math.random() * D.SKIN_TONES.length);
    state.hairIdx = Math.floor(Math.random() * D.HAIR_STYLES.length);
    state.beardIdx = Math.floor(Math.random() * D.BEARD_STYLES.length);
    state.hairColIdx = Math.floor(Math.random() * D.HAIR_COLORS.length);
    syncCreatorAppearance();

    // Rozdaj losowo 9 punktów startowych
    D.STATS.forEach((s) => { state.hero.stats[s.key] = (s.key === 'cha' || s.key === 'mag') ? 1 : 2; });
    state.creatorPoints = 9;
    while (state.creatorPoints > 0) {
      const pick = D.STATS[Math.floor(Math.random() * D.STATS.length)].key;
      state.hero.stats[pick] += 1;
      state.creatorPoints -= 1;
    }
    renderCreatorStats();
  }

  // --- EKRAN 2: MIASTO DOOMTREK I SKLEPY ---
  function generateDuelOpponents() {
    const lvl = state.hero.level;
    const tiers = [
      { diff: 'Rozgrzewka', lvlMod: 0, goldBase: 95, xpBase: 55 },
      { diff: 'Równy Rywal', lvlMod: 1, goldBase: 165, xpBase: 90 },
      { diff: 'Krwawy Łowca', lvlMod: 2, goldBase: 260, xpBase: 140 }
    ];

    state.duelOpponents = tiers.map((t, idx) => {
      const eLvl = Math.max(1, lvl + t.lvlMod);
      return buildGeneratedGladiator(eLvl, t.diff, t.goldBase + eLvl * 38, t.xpBase + eLvl * 24, idx);
    });
  }

  function buildGeneratedGladiator(level, subtitle, rewardGold, rewardXp, seedOffset = 0) {
    const namePool = [
      'Gajusz Okrutny', 'Drako z Tracji', 'Młot z Kartaginy', 'Krwawy Rufus',
      'Wulkanus', ' Tytan z Rodos', 'Kassjusz Żmija', 'Gorgon Łamacz',
      'Srebrny Centurion', 'Kruk Północy', 'Batiatus Młodszy', 'Żelazny Wilczur'
    ];
    const name = namePool[(level * 3 + seedOffset * 5 + Math.floor(Math.random() * namePool.length)) % namePool.length].trim();

    const stats = { str: 2, agi: 2, atk: 2, def: 2, vit: 2, cha: 1, sta: 2, mag: 1 };
    let pool = 4 + level * 3;
    const keys = Object.keys(stats);
    while (pool > 0) {
      const k = keys[Math.floor(Math.random() * keys.length)];
      stats[k] += 1;
      pool -= 1;
    }

    const availMelee = D.MELEE_WEAPONS.filter((w) => w.reqLvl <= level + 1);
    const melee = availMelee[Math.min(availMelee.length - 1, Math.max(0, availMelee.length - 1 - (seedOffset === 0 ? 1 : 0)))].id;

    const availRanged = D.RANGED_WEAPONS.filter((w) => w.reqLvl <= level);
    const ranged = (level >= 2 && Math.random() > 0.4)
      ? availRanged[Math.floor(Math.random() * availRanged.length)].id
      : 'none';

    const pickArmor = (slot) => {
      const items = D.ARMOR_ITEMS.filter((a) => a.slot === slot && a.reqLvl <= level);
      return items[Math.floor(Math.random() * items.length)].id;
    };

    const spells = stats.mag >= 3
      ? D.SPELLS.filter((sp) => sp.reqMag <= stats.mag).map((s) => s.id).slice(0, 2)
      : [];

    return {
      name,
      title: subtitle,
      lvl: level,
      skin: D.SKIN_TONES[Math.floor(Math.random() * D.SKIN_TONES.length)].id,
      hair: D.HAIR_STYLES[Math.floor(Math.random() * D.HAIR_STYLES.length)].id,
      beard: D.BEARD_STYLES[Math.floor(Math.random() * D.BEARD_STYLES.length)].id,
      hairColor: D.HAIR_COLORS[Math.floor(Math.random() * D.HAIR_COLORS.length)].id,
      stats,
      melee,
      ranged,
      armor: {
        boots: pickArmor('boots'),
        chest: pickArmor('chest'),
        helm: pickArmor('helm'),
        shoulders: pickArmor('shoulders'),
        shield: pickArmor('shield')
      },
      spells,
      rewardGold,
      rewardXp,
      taunt: D.TAUNTS_ENEMY[Math.floor(Math.random() * D.TAUNTS_ENEMY.length)]
    };
  }

  function renderTownWorkspace() {
    updateHeaderHud();
    document.querySelectorAll('.nav-tab').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === state.townTab);
    });

    const ws = document.getElementById('town-workspace');
    if (state.townTab === 'arena') {
      renderArenaHub(ws);
    } else if (state.townTab === 'weapons') {
      renderWeaponsShop(ws);
    } else if (state.townTab === 'armor') {
      renderArmorShop(ws);
    } else if (state.townTab === 'magic') {
      renderMagicShop(ws);
    } else if (state.townTab === 'stats') {
      renderStatsUpgrade(ws);
    }
  }

  function renderArenaHub(ws) {
    if (state.duelOpponents.length === 0) generateDuelOpponents();
    const h = state.hero;
    const activeT = h.activeTournament;

    let tourneyHtml = '';
    if (activeT) {
      const tData = D.TOURNAMENTS.find((t) => t.id === activeT.id);
      const isBossRound = activeT.round > tData.rounds;
      const stageLabel = isBossRound
        ? `FINAŁ Z CZEMPIONEM: ${tData.boss.name} (${tData.boss.title})`
        : `Walka eliminacyjna ${activeT.round} z ${tData.rounds}`;

      tourneyHtml = `
        <div class="item-card equipped">
          <div class="item-top">
            <strong>🏆 Trwający Turniej: ${tData.name}</strong>
            <span class="item-meta">Nagroda: 🪙 ${tData.rewardGold} zł + ${tData.rewardXp} PD</span>
          </div>
          <p class="item-desc">${stageLabel}. Między walkami możesz kupować sprzęt i mikstury!</p>
          <div class="item-bottom">
            <button type="button" id="btn-abandon-tourney" class="btn btn-stone btn-compact">Wycofaj się</button>
            <button type="button" id="btn-fight-tourney" class="btn btn-gold">Walcz w Turnieju ⚔️</button>
          </div>
        </div>
      `;
    } else {
      const cards = D.TOURNAMENTS.map((t) => {
        const unlocked = t.id <= h.tournamentUnlocked;
        const beaten = t.id < h.tournamentUnlocked;
        return `
          <div class="item-card ${beaten ? 'equipped' : ''}">
            <div class="item-top">
              <strong>${t.id}. ${t.name} ${beaten ? '✓' : ''}</strong>
              <span class="item-meta">🪙 ${t.rewardGold} zł</span>
            </div>
            <p class="item-desc">Czempion: <strong>${t.boss.name}</strong> (${t.boss.title}) • Etapy: ${t.rounds + 1}</p>
            <div class="item-bottom">
              <span class="req-tag ${h.level < t.recLvl ? 'locked' : ''}">Zalecany poz. ${t.recLvl}</span>
              <button type="button" class="btn ${unlocked ? 'btn-gold' : 'btn-stone'} btn-compact" data-start-tourney="${t.id}" ${!unlocked ? 'disabled' : ''}>
                ${unlocked ? 'Rozpocznij' : 'Zablokowany'}
              </button>
            </div>
          </div>
        `;
      }).join('');
      tourneyHtml = `<div class="catalog-grid">${cards}</div>`;
    }

    const duelCards = state.duelOpponents.map((op, idx) => `
      <div class="item-card">
        <div class="item-top">
          <strong>${op.name}</strong>
          <span class="item-meta">Poz. ${op.lvl} (${op.title})</span>
        </div>
        <p class="item-desc">Nagroda: 🪙 ${op.rewardGold} zł • ${op.rewardXp} PD</p>
        <div class="item-bottom">
          <span class="req-tag">SIŁ ${op.stats.str} • ATK ${op.stats.atk} • OBR ${op.stats.def}</span>
          <button type="button" class="btn btn-crimson btn-compact" data-duel-idx="${idx}">Pojedynek ⚔️</button>
        </div>
      </div>
    `).join('');

    ws.innerHTML = `
      <div class="workspace-header">
        <h2>🏟️ Bractwo Koloseum — Pojedynki i Turnieje</h2>
        <button type="button" id="btn-refresh-duels" class="btn btn-stone btn-compact">🔄 Nowi rywale</button>
      </div>
      <h3>Szybki Pojedynek na Piasku (Złoto i Doświadczenie)</h3>
      <div class="catalog-grid">${duelCards}</div>
      <h3>Turnieje Imperatora Antaresa</h3>
      ${tourneyHtml}
    `;

    ws.querySelector('#btn-refresh-duels').addEventListener('click', () => {
      window.SFX.click();
      generateDuelOpponents();
      renderArenaHub(ws);
    });

    ws.querySelectorAll('[data-duel-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const op = state.duelOpponents[Number(btn.dataset.duelIdx)];
        startCombat(op, { mode: 'duel' });
      });
    });

    ws.querySelectorAll('[data-start-tourney]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.SFX.click();
        state.hero.activeTournament = {
          id: Number(btn.dataset.startTourney),
          round: 1
        };
        renderArenaHub(ws);
      });
    });

    const fightBtn = ws.querySelector('#btn-fight-tourney');
    if (fightBtn) {
      fightBtn.addEventListener('click', () => {
        const tData = D.TOURNAMENTS.find((t) => t.id === state.hero.activeTournament.id);
        const isBoss = state.hero.activeTournament.round > tData.rounds;
        if (isBoss) {
          const bossCopy = JSON.parse(JSON.stringify(tData.boss));
          bossCopy.rewardGold = tData.rewardGold;
          bossCopy.rewardXp = tData.rewardXp;
          startCombat(bossCopy, { mode: 'tourney_boss', tourney: tData });
        } else {
          const roundLvl = Math.max(1, tData.recLvl + state.hero.activeTournament.round - 1);
          const opp = buildGeneratedGladiator(
            roundLvl,
            `${tData.name} — Etap ${state.hero.activeTournament.round}`,
            Math.round(tData.rewardGold * 0.3),
            Math.round(tData.rewardXp * 0.35),
            state.hero.activeTournament.round
          );
          startCombat(opp, { mode: 'tourney_round', tourney: tData });
        }
      });
    }

    const abandonBtn = ws.querySelector('#btn-abandon-tourney');
    if (abandonBtn) {
      abandonBtn.addEventListener('click', () => {
        window.SFX.click();
        state.hero.activeTournament = null;
        renderArenaHub(ws);
      });
    }
  }

  function renderWeaponsShop(ws) {
    const h = state.hero;
    const isMelee = state.weaponSubTab === 'melee';
    const list = isMelee ? D.MELEE_WEAPONS : D.RANGED_WEAPONS.filter((r) => r.id !== 'none');

    const cards = list.map((item) => {
      const owned = isMelee ? h.ownedMelee.includes(item.id) : h.ownedRanged.includes(item.id);
      const equipped = isMelee ? h.melee === item.id : h.ranged === item.id;
      const price = getDiscountedPrice(item.price);
      const canAfford = h.gold >= price && h.level >= item.reqLvl;

      return `
        <div class="item-card ${equipped ? 'equipped' : ''}">
          <div class="item-top">
            <strong>${item.name}</strong>
            <span class="item-meta">${item.minDmg}–${item.maxDmg} obr.${item.ammo ? ` • ${item.ammo} poc.` : ''}</span>
          </div>
          <p class="item-desc">${item.desc}</p>
          <div class="item-bottom">
            <span class="req-tag ${h.level < item.reqLvl ? 'locked' : ''}">Wym. poz. ${item.reqLvl}</span>
            ${equipped
              ? '<span class="badge-pill gold-text">W dłoni ✓</span>'
              : owned
                ? `<button type="button" class="btn btn-stone btn-compact" data-equip-w="${item.id}">Załóż</button>`
                : `<button type="button" class="btn btn-gold btn-compact" data-buy-w="${item.id}" ${!canAfford ? 'disabled' : ''}>Kup 🪙 ${price}</button>`
            }
          </div>
        </div>
      `;
    }).join('');

    ws.innerHTML = `
      <div class="workspace-header">
        <h2>⚔️ Zbrojownia Mistrza Stali</h2>
        <div class="sub-tabs">
          <button type="button" class="btn ${isMelee ? 'btn-gold' : 'btn-stone'} btn-compact" data-wtab="melee">Broń Biała</button>
          <button type="button" class="btn ${!isMelee ? 'btn-gold' : 'btn-stone'} btn-compact" data-wtab="ranged">Łuki i Oszczepy</button>
        </div>
      </div>
      <div class="catalog-grid">${cards}</div>
    `;

    ws.querySelectorAll('[data-wtab]').forEach((b) => {
      b.addEventListener('click', () => {
        window.SFX.click();
        state.weaponSubTab = b.dataset.wtab;
        renderWeaponsShop(ws);
      });
    });

    ws.querySelectorAll('[data-buy-w]').forEach((b) => {
      b.addEventListener('click', () => {
        const item = list.find((x) => x.id === b.dataset.buyW);
        const price = getDiscountedPrice(item.price);
        if (!item || h.gold < price || h.level < item.reqLvl) return;
        h.gold -= price;
        if (isMelee) {
          h.ownedMelee.push(item.id);
          h.melee = item.id;
        } else {
          h.ownedRanged.push(item.id);
          h.ranged = item.id;
        }
        window.SFX.coin();
        updateHeaderHud();
        renderWeaponsShop(ws);
      });
    });

    ws.querySelectorAll('[data-equip-w]').forEach((b) => {
      b.addEventListener('click', () => {
        if (isMelee) h.melee = b.dataset.equipW;
        else h.ranged = b.dataset.equipW;
        window.SFX.click();
        renderWeaponsShop(ws);
      });
    });
  }

  function renderArmorShop(ws) {
    const h = state.hero;
    const slots = [
      { id: 'chest', label: 'Kiryse' },
      { id: 'helm', label: 'Hełmy' },
      { id: 'shield', label: 'Tarcze' },
      { id: 'shoulders', label: 'Naramienniki' },
      { id: 'boots', label: 'Sandały' }
    ];

    const items = D.ARMOR_ITEMS.filter((a) => a.slot === state.armorSubTab && a.price > 0);
    const cards = items.map((item) => {
      const owned = h.ownedArmor.includes(item.id);
      const equipped = h.armor[item.slot] === item.id;
      const price = getDiscountedPrice(item.price);
      const canAfford = h.gold >= price && h.level >= item.reqLvl;

      return `
        <div class="item-card ${equipped ? 'equipped' : ''}">
          <div class="item-top">
            <strong>${item.name}</strong>
            <span class="item-meta">+${item.armor} Pancerza • +${item.defBonus} OBR</span>
          </div>
          <div class="item-bottom">
            <span class="req-tag ${h.level < item.reqLvl ? 'locked' : ''}">Wym. poz. ${item.reqLvl}</span>
            ${equipped
              ? '<span class="badge-pill gold-text">Założono ✓</span>'
              : owned
                ? `<button type="button" class="btn btn-stone btn-compact" data-equip-a="${item.id}">Załóż</button>`
                : `<button type="button" class="btn btn-gold btn-compact" data-buy-a="${item.id}" ${!canAfford ? 'disabled' : ''}>Kup 🪙 ${price}</button>`
            }
          </div>
        </div>
      `;
    }).join('');

    ws.innerHTML = `
      <div class="workspace-header">
        <h2>🛡️ Kuźnia Płatnerza (Pancerz: ${calcTotalArmor(h.armor).armor})</h2>
        <div class="sub-tabs">
          ${slots.map((s) => `<button type="button" class="btn ${state.armorSubTab === s.id ? 'btn-gold' : 'btn-stone'} btn-compact" data-atab="${s.id}">${s.label}</button>`).join('')}
        </div>
      </div>
      <div class="catalog-grid">${cards}</div>
    `;

    ws.querySelectorAll('[data-atab]').forEach((b) => {
      b.addEventListener('click', () => {
        window.SFX.click();
        state.armorSubTab = b.dataset.atab;
        renderArmorShop(ws);
      });
    });

    ws.querySelectorAll('[data-buy-a]').forEach((b) => {
      b.addEventListener('click', () => {
        const item = items.find((x) => x.id === b.dataset.buyA);
        const price = getDiscountedPrice(item.price);
        if (!item || h.gold < price || h.level < item.reqLvl) return;
        h.gold -= price;
        h.ownedArmor.push(item.id);
        h.armor[item.slot] = item.id;
        window.SFX.coin();
        updateHeaderHud();
        renderArmorShop(ws);
      });
    });

    ws.querySelectorAll('[data-equip-a]').forEach((b) => {
      b.addEventListener('click', () => {
        const item = items.find((x) => x.id === b.dataset.equipA);
        if (item) h.armor[item.slot] = item.id;
        window.SFX.click();
        renderArmorShop(ws);
      });
    });
  }

  function renderMagicShop(ws) {
    const h = state.hero;
    const isPotions = state.magicSubTab === 'potions';

    let cards = '';
    if (isPotions) {
      cards = D.POTIONS.map((p) => {
        const price = getDiscountedPrice(p.price);
        const count = h.potions[p.id] || 0;
        return `
          <div class="item-card">
            <div class="item-top">
              <strong>🧪 ${p.name}</strong>
              <span class="item-meta">Posiadasz: ${count} szt.</span>
            </div>
            <p class="item-desc">${p.desc}</p>
            <div class="item-bottom">
              <span class="req-tag">Do użycia w walce</span>
              <button type="button" class="btn btn-gold btn-compact" data-buy-pot="${p.id}" ${h.gold < price ? 'disabled' : ''}>Kup 🪙 ${price}</button>
            </div>
          </div>
        `;
      }).join('');
    } else {
      cards = D.SPELLS.map((sp) => {
        const known = h.spells.includes(sp.id);
        const price = getDiscountedPrice(sp.price);
        const canLearn = !known && h.gold >= price && h.stats.mag >= sp.reqMag;
        return `
          <div class="item-card ${known ? 'equipped' : ''}">
            <div class="item-top">
              <strong>✨ ${sp.name}</strong>
              <span class="item-meta">Koszt: ${sp.manaCost} MP</span>
            </div>
            <p class="item-desc">${sp.desc}</p>
            <div class="item-bottom">
              <span class="req-tag ${h.stats.mag < sp.reqMag ? 'locked' : ''}">Wym. Magia ${sp.reqMag}</span>
              ${known
                ? '<span class="badge-pill gold-text">Poznano ✓</span>'
                : `<button type="button" class="btn btn-gold btn-compact" data-buy-sp="${sp.id}" ${!canLearn ? 'disabled' : ''}>Naucz się 🪙 ${price}</button>`
              }
            </div>
          </div>
        `;
      }).join('');
    }

    ws.innerHTML = `
      <div class="workspace-header">
        <h2>🔮 Wieża Arkana i Alchemik</h2>
        <div class="sub-tabs">
          <button type="button" class="btn ${isPotions ? 'btn-gold' : 'btn-stone'} btn-compact" data-mtab="potions">Eliksiry</button>
          <button type="button" class="btn ${!isPotions ? 'btn-gold' : 'btn-stone'} btn-compact" data-mtab="spells">Księga Zaklęć</button>
        </div>
      </div>
      <div class="catalog-grid">${cards}</div>
    `;

    ws.querySelectorAll('[data-mtab]').forEach((b) => {
      b.addEventListener('click', () => {
        window.SFX.click();
        state.magicSubTab = b.dataset.mtab;
        renderMagicShop(ws);
      });
    });

    ws.querySelectorAll('[data-buy-pot]').forEach((b) => {
      b.addEventListener('click', () => {
        const p = D.POTIONS.find((x) => x.id === b.dataset.buyPot);
        const price = getDiscountedPrice(p.price);
        if (!p || h.gold < price) return;
        h.gold -= price;
        h.potions[p.id] = (h.potions[p.id] || 0) + 1;
        window.SFX.coin();
        updateHeaderHud();
        renderMagicShop(ws);
      });
    });

    ws.querySelectorAll('[data-buy-sp]').forEach((b) => {
      b.addEventListener('click', () => {
        const sp = D.SPELLS.find((x) => x.id === b.dataset.buySp);
        const price = getDiscountedPrice(sp.price);
        if (!sp || h.gold < price || h.stats.mag < sp.reqMag) return;
        h.gold -= price;
        h.spells.push(sp.id);
        window.SFX.heal();
        updateHeaderHud();
        renderMagicShop(ws);
      });
    });
  }

  function renderStatsUpgrade(ws) {
    const h = state.hero;
    const rows = D.STATS.map((st) => `
      <div class="stat-row">
        <div class="stat-label-box">
          <strong>${st.name}</strong>
          <small>${st.desc}</small>
        </div>
        <div class="stat-controls">
          <span class="stat-val">${h.stats[st.key]}</span>
          <button type="button" class="stat-btn plus" data-lvl-stat="${st.key}" aria-label="Ulepsz ${st.name}" ${h.skillPoints <= 0 ? 'disabled' : ''}>+</button>
        </div>
      </div>
    `).join('');

    ws.innerHTML = `
      <div class="workspace-header">
        <h2>💪 Trening Gladiatora</h2>
        <span class="points-counter">Dostępne punkty: <strong>${h.skillPoints}</strong></span>
      </div>
      <div class="stats-grid">${rows}</div>
    `;

    ws.querySelectorAll('[data-lvl-stat]').forEach((b) => {
      b.addEventListener('click', () => {
        if (h.skillPoints <= 0) return;
        h.stats[b.dataset.lvlStat] += 1;
        h.skillPoints -= 1;
        window.SFX.click();
        updateHeaderHud();
        renderStatsUpgrade(ws);
      });
    });
  }

  // --- EKRAN 3: SYSTEM WALKI TUROWEJ NA ARENIE ---
  function createCombatFighter(src, isEnemy, startPos) {
    const armInfo = calcTotalArmor(src.armor);
    const rangedObj = D.RANGED_WEAPONS.find((r) => r.id === src.ranged) || D.RANGED_WEAPONS[0];
    const maxHp = calcMaxHp(src.stats, src.lvl || src.level || 1);
    const maxSta = calcMaxSta(src.stats);
    const maxMp = calcMaxMana(src.stats);

    return {
      isEnemy,
      name: src.name,
      skin: src.skin,
      hair: src.hair,
      beard: src.beard,
      hairColor: src.hairColor,
      stats: { ...src.stats },
      melee: src.melee,
      ranged: src.ranged,
      ammo: rangedObj.ammo || 0,
      armor: { ...src.armor },
      spells: [...(src.spells || [])],
      hp: maxHp,
      maxHp,
      arm: armInfo.armor,
      maxArm: Math.max(1, armInfo.armor),
      defBonus: armInfo.defBonus,
      tempDef: 0,
      tempDefTurns: 0,
      sta: maxSta,
      maxSta,
      mp: maxMp,
      maxMp,
      pos: startPos,
      renderPos: startPos,
      jumpOffset: 0,
      animState: 'idle',
      animProgress: 0,
      tauntBubble: '',
      tauntTimer: 0
    };
  }

  function startCombat(opponent, meta) {
    window.SFX.fanfare();
    const player = createCombatFighter(state.hero, false, -5.5);
    const enemy = createCombatFighter(opponent, true, 5.5);

    if (opponent.taunt) {
      enemy.tauntBubble = opponent.taunt;
      enemy.tauntTimer = 3.0;
    }

    state.combat = {
      player,
      enemy,
      opponentRaw: opponent,
      meta,
      turn: 'player',
      busy: false,
      finished: false,
      crowdHype: clamp(32 + state.hero.stats.cha * 3, 25, 95),
      trayMode: null
    };

    document.getElementById('subaction-tray').hidden = true;
    setCombatLog(`Na piasek wychodzi ${opponent.name}! Rozpocznij walkę!`);
    setScreen('arena');
    updateCombatUi();
  }

  function getDistance() {
    if (!state.combat) return 10;
    return Math.abs(state.combat.enemy.pos - state.combat.player.pos);
  }

  function isMeleeRange() {
    return getDistance() <= 2.65;
  }

  function calcMeleeHitChance(attacker, defender, mode) {
    const weapon = D.MELEE_WEAPONS.find((w) => w.id === attacker.melee) || D.MELEE_WEAPONS[0];
    const atkScore = attacker.stats.atk * 4.5 + (weapon.bonusAtk || 0) * 2;
    const defScore = (defender.stats.def + defender.defBonus + defender.tempDef) * 3.8;
    const baseMap = { quick: 78, normal: 62, power: 44 };
    const raw = (baseMap[mode] || 62) + (atkScore - defScore);
    return Math.round(clamp(raw, 18, 95));
  }

  function calcRangedHitChance(attacker, defender) {
    const dist = getDistance();
    const agiScore = attacker.stats.agi * 4.2 + attacker.stats.atk * 1.6;
    const defScore = (defender.stats.def + defender.defBonus + defender.tempDef) * 2.8;
    const distPenalty = Math.max(0, (dist - 5) * 2.2);
    return Math.round(clamp(66 + agiScore - defScore - distPenalty, 20, 92));
  }

  function setCombatLog(msg) {
    const el = document.getElementById('combat-log-strip');
    if (el) el.textContent = msg;
  }

  function updateCombatUi() {
    const c = state.combat;
    if (!c) return;
    const p = c.player;
    const e = c.enemy;

    document.getElementById('p-combat-name').textContent = p.name;
    document.getElementById('e-combat-name').textContent = e.name;
    document.getElementById('p-combat-ammo').textContent = p.ranged !== 'none' ? `🏹 ${p.ammo}` : '';
    document.getElementById('e-combat-ammo').textContent = e.ranged !== 'none' ? `🏹 ${e.ammo}` : '';

    const setBar = (prefix, cur, max, suffix) => {
      const pct = max > 0 ? clamp((cur / max) * 100, 0, 100) : 0;
      document.getElementById(`${prefix}-bar`).style.inlineSize = `${pct}%`;
      document.getElementById(`${prefix}-txt`).textContent = `${Math.max(0, Math.round(cur))}/${Math.round(max)} ${suffix}`;
    };

    // Mapowanie ID pasków
    const updateFighterBars = (who, f) => {
      document.getElementById(`${who}-bar-hp`).style.inlineSize = `${clamp((f.hp / f.maxHp) * 100, 0, 100)}%`;
      document.getElementById(`${who}-txt-hp`).textContent = `${Math.max(0, Math.round(f.hp))}/${f.maxHp} HP`;

      const armPct = f.maxArm > 0 ? clamp((f.arm / f.maxArm) * 100, 0, 100) : 0;
      document.getElementById(`${who}-bar-arm`).style.inlineSize = `${armPct}%`;
      document.getElementById(`${who}-txt-arm`).textContent = `${Math.max(0, Math.round(f.arm))} Pancerz`;

      document.getElementById(`${who}-bar-sta`).style.inlineSize = `${clamp((f.sta / f.maxSta) * 100, 0, 100)}%`;
      document.getElementById(`${who}-txt-sta`).textContent = `${Math.max(0, Math.round(f.sta))} EN`;

      document.getElementById(`${who}-bar-mp`).style.inlineSize = `${clamp((f.mp / f.maxMp) * 100, 0, 100)}%`;
      document.getElementById(`${who}-txt-mp`).textContent = `${Math.max(0, Math.round(f.mp))} MP`;
    };

    updateFighterBars('p', p);
    updateFighterBars('e', e);

    const dist = getDistance();
    const inMelee = isMeleeRange();
    document.getElementById('distance-readout').textContent = `Dystans: ${dist.toFixed(1)} m ${inMelee ? '(Zwarcie!)' : ''}`;
    document.getElementById('crowd-pct').textContent = `${Math.round(c.crowdHype)}%`;
    document.getElementById('turn-banner').textContent = c.turn === 'player' ? 'Twoja Tura' : `Tura: ${e.name}`;

    const locked = c.busy || c.turn !== 'player' || c.finished;

    document.getElementById('pct-quick').textContent = inMelee ? `${calcMeleeHitChance(p, e, 'quick')}% • 8 EN` : 'Za daleko';
    document.getElementById('pct-normal').textContent = inMelee ? `${calcMeleeHitChance(p, e, 'normal')}% • 13 EN` : 'Za daleko';
    document.getElementById('pct-power').textContent = inMelee ? `${calcMeleeHitChance(p, e, 'power')}% • 20 EN` : 'Za daleko';

    document.getElementById('act-step-back').disabled = locked || p.sta < 6 || p.pos <= -9.2;
    document.getElementById('act-step-fwd').disabled = locked || p.sta < 6 || inMelee;
    document.getElementById('act-charge').disabled = locked || p.sta < 14 || inMelee;

    document.getElementById('act-quick').disabled = locked || !inMelee || p.sta < 8;
    document.getElementById('act-normal').disabled = locked || !inMelee || p.sta < 13;
    document.getElementById('act-power').disabled = locked || !inMelee || p.sta < 20;

    const canShoot = p.ranged !== 'none' && p.ammo > 0 && !inMelee && p.sta >= 10;
    document.getElementById('pct-ranged').textContent = p.ranged === 'none'
      ? 'Brak'
      : p.ammo <= 0
        ? '0 poc.'
        : inMelee
          ? 'W zwarciu!'
          : `${calcRangedHitChance(p, e)}% (${p.ammo})`;
    document.getElementById('act-ranged').disabled = locked || !canShoot;

    document.getElementById('act-taunt').disabled = locked || p.sta < 10;
    document.getElementById('cnt-magic').textContent = `${p.spells.length} czar.`;
    document.getElementById('act-magic').disabled = locked || p.spells.length === 0;

    const totalPots = Object.values(state.hero.potions).reduce((a, b) => a + b, 0);
    document.getElementById('cnt-potions').textContent = `${totalPots} szt.`;
    document.getElementById('act-potions').disabled = locked || totalPots === 0;
    document.getElementById('act-rest').disabled = locked;
  }

  function applyDamage(target, rawDmg, armorPierce = false) {
    let remaining = Math.max(1, Math.round(rawDmg));
    if (!armorPierce && target.arm > 0) {
      const absorbed = Math.min(target.arm, Math.round(remaining * 0.58));
      target.arm = Math.max(0, target.arm - absorbed);
      remaining = Math.max(1, remaining - Math.round(absorbed * 0.72));
    }
    target.hp = Math.max(0, target.hp - remaining);
    return remaining;
  }

  function animateValue(fighter, targetPos, jumpHeight, durationMs, cb) {
    const startPos = fighter.pos;
    const startTime = performance.now();
    fighter.animState = jumpHeight > 0 ? 'jump' : 'walk';

    function step(now) {
      const t = clamp((now - startTime) / durationMs, 0, 1);
      fighter.renderPos = startPos + (targetPos - startPos) * t;
      fighter.jumpOffset = jumpHeight > 0 ? Math.sin(t * Math.PI) * jumpHeight : 0;
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        fighter.pos = targetPos;
        fighter.renderPos = targetPos;
        fighter.jumpOffset = 0;
        fighter.animState = 'idle';
        if (cb) cb();
      }
    }
    requestAnimationFrame(step);
  }

  function animateActionState(fighter, animName, durationMs, cb) {
    const startTime = performance.now();
    fighter.animState = animName;
    fighter.animProgress = 0;

    function step(now) {
      const t = clamp((now - startTime) / durationMs, 0, 1);
      fighter.animProgress = t;
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        fighter.animState = 'idle';
        fighter.animProgress = 0;
        if (cb) cb();
      }
    }
    requestAnimationFrame(step);
  }

  // --- WYKONYWANIE AKCJI BOJOWYCH ---
  function executeMove(actor, target, kind, done) {
    const dir = target.pos >= actor.pos ? 1 : -1;
    const stepBase = 1.6 + actor.stats.agi * 0.16;

    if (kind === 'back') {
      actor.sta = Math.max(0, actor.sta - 6);
      const dest = clamp(actor.pos - dir * stepBase, -9.4, 9.4);
      window.SFX.step();
      setCombatLog(`${actor.name} cofa się, szukając dystansu.`);
      animateValue(actor, dest, 0, 240, done);
    } else if (kind === 'fwd') {
      actor.sta = Math.max(0, actor.sta - 6);
      const maxAdvance = target.pos - dir * 1.95;
      const dest = dir > 0 ? Math.min(maxAdvance, actor.pos + stepBase) : Math.max(maxAdvance, actor.pos - stepBase);
      window.SFX.step();
      setCombatLog(`${actor.name} rusza naprzód.`);
      animateValue(actor, dest, 0, 240, done);
    } else {
      actor.sta = Math.max(0, actor.sta - 14);
      const leap = 3.2 + actor.stats.agi * 0.25;
      const maxAdvance = target.pos - dir * 1.9;
      const dest = dir > 0 ? Math.min(maxAdvance, actor.pos + leap) : Math.max(maxAdvance, actor.pos - leap);
      window.SFX.jump();
      setCombatLog(`${actor.name} wykonuje potężny skok bojowy!`);
      animateValue(actor, dest, 34, 340, done);
    }
  }

  function executeMelee(actor, target, mode, done) {
    const costMap = { quick: 8, normal: 13, power: 20 };
    const multMap = { quick: 0.76, normal: 1.05, power: 1.62 };
    const labelMap = { quick: 'szybki cios', normal: 'atak mieczem', power: 'potężne uderzenie' };

    actor.sta = Math.max(0, actor.sta - costMap[mode]);
    const chance = calcMeleeHitChance(actor, target, mode);
    const roll = Math.random() * 100;
    const weapon = D.MELEE_WEAPONS.find((w) => w.id === actor.melee) || D.MELEE_WEAPONS[0];

    window.SFX.swing();
    animateActionState(actor, 'attack', 360, () => {
      const tx = target.screenX || 260;
      const ty = target.screenY || 140;

      if (roll <= chance) {
        const base = weapon.minDmg + Math.random() * (weapon.maxDmg - weapon.minDmg);
        const strBonus = actor.stats.str * 2.35;
        const isCrit = Math.random() < (mode === 'power' ? 0.24 : 0.12);
        const raw = (base + strBonus) * multMap[mode] * (isCrit ? 1.45 : 1);
        const dealt = applyDamage(target, raw, false);

        window.SFX.hit(mode === 'power' || isCrit);
        window.Renderer.triggerShake(mode === 'power' || isCrit ? 10 : 5, 0.25);
        window.Renderer.spawnParticles(tx, ty, '#c62828', mode === 'power' ? 22 : 13, 180);
        window.Renderer.spawnFloatingText(
          tx,
          ty - 32,
          isCrit ? `-${dealt}! KRYTYK!` : `-${dealt}`,
          isCrit ? '#ffeb3b' : '#ff6e59',
          mode === 'power' || isCrit
        );

        state.combat.crowdHype = clamp(state.combat.crowdHype + (isCrit ? 9 : 4), 10, 100);
        setCombatLog(`${actor.name} wyprowadza ${labelMap[mode]} i zadaje ${dealt} obrażeń!`);

        // Odrzut przy Silnym Ataku
        if (mode === 'power' && target.hp > 0) {
          const dir = target.pos >= actor.pos ? 1 : -1;
          const pushed = clamp(target.pos + dir * (1.1 + actor.stats.str * 0.08), -9.4, 9.4);
          animateValue(target, pushed, 10, 200, done);
          return;
        }
        animateActionState(target, 'hurt', 220, done);
      } else {
        window.SFX.block();
        window.Renderer.spawnParticles(tx, ty, '#ffd54f', 9, 130, 180);
        window.Renderer.spawnFloatingText(tx, ty - 28, 'BLOK / UNIK!', '#cfd8dc', false);
        setCombatLog(`${target.name} paruje ${labelMap[mode]}!`);
        done();
      }
    });
  }

  function executeRanged(actor, target, done) {
    const weapon = D.RANGED_WEAPONS.find((w) => w.id === actor.ranged);
    if (!weapon || actor.ammo <= 0) {
      done();
      return;
    }
    actor.ammo -= 1;
    actor.sta = Math.max(0, actor.sta - 10);
    const chance = calcRangedHitChance(actor, target);
    window.SFX.bow();

    const fx = actor.screenX || 120;
    const fy = actor.screenY || 140;
    const tx = target.screenX || 360;
    const ty = target.screenY || 140;

    window.Renderer.spawnProjectile(fx, fy, tx, ty, weapon.kind, weapon.color, () => {
      if (Math.random() * 100 <= chance) {
        const base = weapon.minDmg + Math.random() * (weapon.maxDmg - weapon.minDmg);
        const raw = base + actor.stats.agi * 1.85;
        const dealt = applyDamage(target, raw, false);
        window.SFX.hit(false);
        window.Renderer.spawnParticles(tx, ty, '#c62828', 12, 150);
        window.Renderer.spawnFloatingText(tx, ty - 30, `-${dealt}`, '#ff8a65', false);
        setCombatLog(`${actor.name} trafia z dystansu (${weapon.name}) za ${dealt} obrażeń!`);
        animateActionState(target, 'hurt', 200, done);
      } else {
        window.SFX.block();
        window.Renderer.spawnFloatingText(tx, ty - 28, 'CHYBIONY!', '#b0bec5', false);
        setCombatLog(`Pocisk ${actor.name} mija cel!`);
        done();
      }
    });
  }

  function executeTaunt(actor, target, done) {
    actor.sta = Math.max(0, actor.sta - 10);
    const pool = actor.isEnemy ? D.TAUNTS_ENEMY : D.TAUNTS_PLAYER;
    actor.tauntBubble = pool[Math.floor(Math.random() * pool.length)];
    actor.tauntTimer = 2.6;

    window.SFX.shout();
    const dir = target.pos >= actor.pos ? 1 : -1;
    window.Renderer.spawnShockwave(actor.screenX || 180, actor.screenY || 140, dir, '#ffd54f');

    animateActionState(actor, 'shout', 380, () => {
      const hitChance = clamp(52 + (actor.stats.cha - target.stats.cha) * 6, 28, 92);
      const tx = target.screenX || 320;
      const ty = target.screenY || 140;

      if (!actor.isEnemy) {
        state.combat.crowdHype = clamp(state.combat.crowdHype + 8 + actor.stats.cha, 10, 100);
      }

      if (Math.random() * 100 <= hitChance) {
        const sonicDmg = applyDamage(target, 5 + actor.stats.cha * 2.7, true);
        target.tempDef = Math.max(-4, target.tempDef - 2);
        target.tempDefTurns = 2;
        window.Renderer.triggerShake(6, 0.2);
        window.Renderer.spawnParticles(tx, ty, '#ffd54f', 12, 150, 80);
        window.Renderer.spawnFloatingText(tx, ty - 30, `-${sonicDmg} KRZYK!`, '#ffd54f', false);
        setCombatLog(`${actor.name} ryczy potężnie! ${target.name} traci ${sonicDmg} HP i pewność w obronie!`);
      } else {
        window.Renderer.spawnFloatingText(tx, ty - 26, 'Niewzruszony', '#cfd8dc', false);
        setCombatLog(`${actor.name} prowokuje tłum, lecz rywal nie drgnął!`);
      }
      done();
    });
  }

  function executeSpell(actor, target, spellId, done) {
    const sp = D.SPELLS.find((s) => s.id === spellId);
    if (!sp || actor.mp < sp.manaCost) {
      done();
      return;
    }
    actor.mp -= sp.manaCost;
    const ax = actor.screenX || 150;
    const ay = actor.screenY || 140;
    const tx = target.screenX || 340;
    const ty = target.screenY || 140;

    if (sp.id === 'fireball') {
      window.SFX.fireball();
      window.Renderer.spawnProjectile(ax, ay, tx, ty, 'fireball', sp.color, () => {
        const dealt = applyDamage(target, sp.baseDmg + actor.stats.mag * sp.scaleMag, true);
        window.Renderer.triggerShake(8, 0.26);
        window.Renderer.spawnParticles(tx, ty, '#ff6d00', 22, 200, 140);
        window.Renderer.spawnFloatingText(tx, ty - 34, `-${dealt} OGIEŃ!`, '#ff9100', true);
        setCombatLog(`${actor.name} ciska Kulę Ognia za ${dealt} obrażeń!`);
        animateActionState(target, 'hurt', 220, done);
      });
    } else if (sp.id === 'zeus_bolt') {
      window.SFX.lightning();
      window.Renderer.spawnLightning(tx, ty + 30);
      const dealt = applyDamage(target, sp.baseDmg + actor.stats.mag * sp.scaleMag, true);
      window.Renderer.triggerShake(11, 0.3);
      window.Renderer.spawnParticles(tx, ty, '#fff176', 24, 220, 120);
      window.Renderer.spawnFloatingText(tx, ty - 36, `-${dealt} PIORUN!`, '#ffee58', true);
      setCombatLog(`Piorun Jowisza razi ${target.name} za ${dealt} obrażeń!`);
      setTimeout(done, 360);
    } else if (sp.id === 'gale_push') {
      window.SFX.shout();
      const dir = target.pos >= actor.pos ? 1 : -1;
      window.Renderer.spawnShockwave(ax, ay, dir, '#80deea');
      const dealt = applyDamage(target, sp.baseDmg + actor.stats.mag * sp.scaleMag, false);
      const pushed = clamp(target.pos + dir * 4.5, -9.4, 9.4);
      window.Renderer.spawnFloatingText(tx, ty - 28, `-${dealt} ODRZUT!`, '#80deea', false);
      setCombatLog(`${actor.name} odrzuca przeciwnika Podmuchem Wichru!`);
      animateValue(target, pushed, 18, 280, done);
    } else if (sp.id === 'divine_heal') {
      window.SFX.heal();
      const healVal = Math.round(sp.baseHeal + actor.stats.mag * sp.scaleMag);
      actor.hp = Math.min(actor.maxHp, actor.hp + healVal);
      window.Renderer.spawnParticles(ax, ay, '#81c784', 18, 120, -60);
      window.Renderer.spawnFloatingText(ax, ay - 32, `+${healVal} HP`, '#81c784', true);
      setCombatLog(`${actor.name} przywołuje Boskie Uzdrowienie (+${healVal} HP)!`);
      setTimeout(done, 340);
    } else if (sp.id === 'iron_skin') {
      window.SFX.heal();
      actor.arm = Math.min(actor.maxArm + sp.armorGain, actor.arm + sp.armorGain);
      actor.maxArm = Math.max(actor.maxArm, actor.arm);
      actor.tempDef = sp.defGain;
      actor.tempDefTurns = 3;
      window.Renderer.spawnParticles(ax, ay, '#cfd8dc', 16, 120, -40);
      window.Renderer.spawnFloatingText(ax, ay - 32, `+${sp.armorGain} PANCERZ`, '#eceff1', false);
      setCombatLog(`${actor.name} utwardza pancerz Żelazną Skórą!`);
      setTimeout(done, 340);
    }
  }

  function executePotion(actor, potId, done) {
    const pot = D.POTIONS.find((p) => p.id === potId);
    if (!pot || (state.hero.potions[potId] || 0) <= 0) {
      done();
      return;
    }
    state.hero.potions[potId] -= 1;
    window.SFX.heal();
    const ax = actor.screenX || 150;
    const ay = actor.screenY || 140;

    if (pot.effect === 'hp') {
      const gain = Math.round(pot.amount + actor.maxHp * pot.pct);
      actor.hp = Math.min(actor.maxHp, actor.hp + gain);
      window.Renderer.spawnFloatingText(ax, ay - 30, `+${gain} HP`, '#ef5350', true);
    } else if (pot.effect === 'sta') {
      const gain = Math.round(pot.amount + actor.maxSta * pot.pct);
      actor.sta = Math.min(actor.maxSta, actor.sta + gain);
      window.Renderer.spawnFloatingText(ax, ay - 30, `+${gain} EN`, '#ffd54f', true);
    } else if (pot.effect === 'mana') {
      const gain = Math.round(pot.amount + actor.maxMp * pot.pct);
      actor.mp = Math.min(actor.maxMp, actor.mp + gain);
      window.Renderer.spawnFloatingText(ax, ay - 30, `+${gain} MP`, '#64b5f6', true);
    }
    window.Renderer.spawnParticles(ax, ay, pot.color, 15, 110, -50);
    setCombatLog(`${actor.name} wypija: ${pot.name}!`);
    setTimeout(done, 320);
  }

  function executeRest(actor, done) {
    const staGain = Math.round(18 + actor.stats.sta * 4.5);
    const mpGain = Math.round(3 + actor.stats.mag * 1.5);
    actor.sta = Math.min(actor.maxSta, actor.sta + staGain);
    actor.mp = Math.min(actor.maxMp, actor.mp + mpGain);
    actor.tempDef = Math.max(actor.tempDef, 3);
    actor.tempDefTurns = Math.max(actor.tempDefTurns, 1);

    window.SFX.click();
    const ax = actor.screenX || 180;
    const ay = actor.screenY || 140;
    window.Renderer.spawnFloatingText(ax, ay - 28, `+${staGain} EN • GARDA`, '#ffe082', false);
    setCombatLog(`${actor.name} przyjmuje gardę i odzyskuje siły (+${staGain} EN).`);
    animateActionState(actor, 'guard', 320, done);
  }

  // --- PRZEPŁYW TUR I SZTUCZNA INTELIGENCJA WROGA ---
  function endTurn() {
    const c = state.combat;
    if (!c || c.finished) return;

    if (c.enemy.hp <= 0) {
      c.enemy.animState = 'dead';
      c.finished = true;
      updateCombatUi();
      setTimeout(() => handleCombatEnd(true), 650);
      return;
    }
    if (c.player.hp <= 0) {
      c.player.animState = 'dead';
      c.finished = true;
      updateCombatUi();
      setTimeout(() => handleCombatEnd(false), 650);
      return;
    }

    if (c.turn === 'player') {
      c.turn = 'enemy';
      if (c.enemy.tempDefTurns > 0) {
        c.enemy.tempDefTurns -= 1;
        if (c.enemy.tempDefTurns === 0) c.enemy.tempDef = 0;
      }
      c.busy = true;
      updateCombatUi();
      setTimeout(runEnemyAi, 520);
    } else {
      c.turn = 'player';
      if (c.player.tempDefTurns > 0) {
        c.player.tempDefTurns -= 1;
        if (c.player.tempDefTurns === 0) c.player.tempDef = 0;
      }
      c.busy = false;
      updateCombatUi();
    }
  }

  function runEnemyAi() {
    const c = state.combat;
    if (!c || c.finished) return;
    const e = c.enemy;
    const p = c.player;
    const inMelee = isMeleeRange();

    // 1. Leczenie magiczne w razie niskiego HP
    if (e.hp < e.maxHp * 0.42 && e.spells.includes('divine_heal') && e.mp >= 18 && Math.random() < 0.7) {
      executeSpell(e, p, 'divine_heal', endTurn);
      return;
    }

    // 2. Odpoczynek, gdy brakuje energii
    if (e.sta < 10) {
      executeRest(e, endTurn);
      return;
    }

    // 3. Zaklęcia ofensywne na dystans
    const dmgSpells = e.spells.filter((id) => {
      const sp = D.SPELLS.find((s) => s.id === id);
      return sp && (sp.type === 'damage' || sp.type === 'buff') && e.mp >= sp.manaCost;
    });
    if (!inMelee && dmgSpells.length > 0 && Math.random() < 0.55) {
      const pick = dmgSpells[Math.floor(Math.random() * dmgSpells.length)];
      executeSpell(e, p, pick, endTurn);
      return;
    }

    // 4. Walka w zwarciu
    if (inMelee) {
      const chancePower = calcMeleeHitChance(e, p, 'power');
      if (e.sta >= 20 && chancePower >= 45 && Math.random() < 0.38) {
        executeMelee(e, p, 'power', endTurn);
      } else if (e.sta >= 13 && Math.random() < 0.65) {
        executeMelee(e, p, 'normal', endTurn);
      } else {
        executeMelee(e, p, 'quick', endTurn);
      }
      return;
    }

    // 5. Broń dystansowa
    if (e.ranged !== 'none' && e.ammo > 0 && e.sta >= 10 && Math.random() < 0.52) {
      executeRanged(e, p, endTurn);
      return;
    }

    // 6. Okrzyk bojowy lub zbliżenie się
    if (e.sta >= 14 && getDistance() > 4.2 && Math.random() < 0.65) {
      executeMove(e, p, 'charge', endTurn);
    } else if (e.sta >= 10 && Math.random() < 0.22) {
      executeTaunt(e, p, endTurn);
    } else {
      executeMove(e, p, 'fwd', endTurn);
    }
  }

  function playerAction(fn) {
    const c = state.combat;
    if (!c || c.busy || c.turn !== 'player' || c.finished) return;
    document.getElementById('subaction-tray').hidden = true;
    c.trayMode = null;
    c.busy = true;
    updateCombatUi();
    fn(endTurn);
  }

  function toggleSubTray(mode) {
    const c = state.combat;
    const tray = document.getElementById('subaction-tray');
    if (!c || c.busy || c.turn !== 'player') return;

    if (c.trayMode === mode && !tray.hidden) {
      tray.hidden = true;
      c.trayMode = null;
      return;
    }

    c.trayMode = mode;
    tray.innerHTML = '';

    if (mode === 'magic') {
      c.player.spells.forEach((spId) => {
        const sp = D.SPELLS.find((s) => s.id === spId);
        if (!sp) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-stone btn-compact';
        btn.disabled = c.player.mp < sp.manaCost;
        btn.textContent = `✨ ${sp.name} (${sp.manaCost} MP)`;
        btn.addEventListener('click', () => {
          playerAction((done) => executeSpell(c.player, c.enemy, sp.id, done));
        });
        tray.appendChild(btn);
      });
    } else if (mode === 'potions') {
      D.POTIONS.forEach((pot) => {
        const cnt = state.hero.potions[pot.id] || 0;
        if (cnt <= 0) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-stone btn-compact';
        btn.textContent = `🧪 ${pot.name} (${cnt})`;
        btn.addEventListener('click', () => {
          playerAction((done) => executePotion(c.player, pot.id, done));
        });
        tray.appendChild(btn);
      });
    }

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn btn-crimson btn-compact';
    closeBtn.textContent = '✕';
    closeBtn.setAttribute('aria-label', 'Zamknij pasek wyboru');
    closeBtn.addEventListener('click', () => {
      tray.hidden = true;
      c.trayMode = null;
    });
    tray.appendChild(closeBtn);
    tray.hidden = false;
  }

  // --- ZAKOŃCZENIE WALKI I NAGRODY ---
  function handleCombatEnd(victory) {
    const c = state.combat;
    const h = state.hero;
    const dlg = document.getElementById('result-dialog');
    const titleEl = document.getElementById('result-dialog-title');
    const bodyEl = document.getElementById('result-dialog-body');

    if (victory) {
      window.SFX.fanfare();
      const hypeBonus = 1 + (c.crowdHype / 100) * 0.35;
      const goldWon = Math.round((c.opponentRaw.rewardGold || 120) * hypeBonus);
      const xpWon = Math.round(c.opponentRaw.rewardXp || 75);

      h.gold += goldWon;
      h.xp += xpWon;
      h.wins += 1;

      let levelsGained = 0;
      while (h.xp >= h.nextXp) {
        h.xp -= h.nextXp;
        h.level += 1;
        h.skillPoints += 3;
        levelsGained += 1;
        h.nextXp = Math.round(h.nextXp * 1.38);
      }

      let tourneyMsg = '';
      if (c.meta.mode === 'tourney_round' && h.activeTournament) {
        h.activeTournament.round += 1;
        const isNextBoss = h.activeTournament.round > c.meta.tourney.rounds;
        tourneyMsg = isNextBoss
          ? `<p><strong>🔥 Awans do Finału!</strong> W następnej walce czeka sam Czempion: <strong>${c.meta.tourney.boss.name}</strong>!</p>`
          : `<p>Awansujesz do kolejnego etapu turnieju <strong>${c.meta.tourney.name}</strong>!</p>`;
      } else if (c.meta.mode === 'tourney_boss') {
        const beatenId = c.meta.tourney.id;
        h.activeTournament = null;
        if (beatenId >= h.tournamentUnlocked && beatenId < D.TOURNAMENTS.length) {
          h.tournamentUnlocked = beatenId + 1;
        }
        tourneyMsg = beatenId === 10
          ? `<p><strong>👑 CHWAŁA NOWEMU IMPERATOROWI!</strong> Imperator Antares padł na kolana! Całe Koloseum należy do Ciebie!</p>`
          : `<p><strong>🏆 Turniej Wygrany!</strong> Pokonałeś czempiona <strong>${c.meta.tourney.boss.name}</strong> i odblokowałeś kolejny turniej Imperium!</p>`;
      }

      generateDuelOpponents();
      titleEl.textContent = '🏆 Zwycięstwo na Piaskach Koloseum!';
      bodyEl.innerHTML = `
        <p>Pokonany przeciwnik: <strong>${c.opponentRaw.name}</strong></p>
        <p>Złoto (z premią tłumu ${Math.round(c.crowdHype)}%): <strong class="gold-text">+${goldWon} zł</strong> • Doświadczenie: <strong>+${xpWon} PD</strong></p>
        ${levelsGained > 0 ? `<p class="gold-text"><strong>⭐ AWANS NA POZIOM ${h.level}!</strong> Zdobywasz +${levelsGained * 3} pkt cech do rozdania w zakładce Cechy!</p>` : ''}
        ${tourneyMsg}
      `;
    } else {
      window.SFX.defeat();
      const consolation = Math.round(25 + h.level * 12);
      h.gold += consolation;
      if (h.activeTournament) {
        h.activeTournament = null;
      }
      titleEl.textContent = '💀 Porażka na Arenie';
      bodyEl.innerHTML = `
        <p><strong>${c.opponentRaw.name}</strong> powalił Cię na piasek, lecz tłum okazał łaskę i medycy opatrzyli Twoje rany.</p>
        <p>Otrzymujesz <strong>+${consolation} zł</strong> za odwagę. Odwiedź zbrojownię lub stocz pojedynek treningowy!</p>
      `;
    }

    dlg.returnValue = '';
    dlg.showModal();
  }

  // --- MODAL KARTY GLADIATORA ---
  function openGladiatorSheet() {
    const h = state.hero;
    const melee = D.MELEE_WEAPONS.find((w) => w.id === h.melee);
    const ranged = D.RANGED_WEAPONS.find((w) => w.id === h.ranged);
    const armInfo = calcTotalArmor(h.armor);

    const body = document.getElementById('sheet-dialog-body');
    body.innerHTML = `
      <div class="sheet-columns">
        <div>
          <h3>Statystyki (${h.name} — Poz. ${h.level})</h3>
          <ul class="sheet-list">
            <li><span>Zdrowie Maks.</span><strong>${calcMaxHp(h.stats, h.level)} HP</strong></li>
            <li><span>Pancerz Łączny</span><strong>${armInfo.armor} (+${armInfo.defBonus} OBR)</strong></li>
            <li><span>Energia / Mana</span><strong>${calcMaxSta(h.stats)} EN / ${calcMaxMana(h.stats)} MP</strong></li>
            <li><span>Zwycięstwa</span><strong>${h.wins}</strong></li>
            ${D.STATS.map((s) => `<li><span>${s.name}</span><strong>${h.stats[s.key]}</strong></li>`).join('')}
          </ul>
        </div>
        <div>
          <h3>Założony Ekwipunek</h3>
          <ul class="sheet-list">
            <li><span>Broń biała</span><strong>${melee ? melee.name : '-'}</strong></li>
            <li><span>Dystans</span><strong>${ranged ? ranged.name : '-'}</strong></li>
            <li><span>Kirys</span><strong>${(D.ARMOR_ITEMS.find((a) => a.id === h.armor.chest) || {}).name || '-'}</strong></li>
            <li><span>Hełm</span><strong>${(D.ARMOR_ITEMS.find((a) => a.id === h.armor.helm) || {}).name || '-'}</strong></li>
            <li><span>Tarcza</span><strong>${(D.ARMOR_ITEMS.find((a) => a.id === h.armor.shield) || {}).name || '-'}</strong></li>
            <li><span>Naramienniki</span><strong>${(D.ARMOR_ITEMS.find((a) => a.id === h.armor.shoulders) || {}).name || '-'}</strong></li>
            <li><span>Sandały</span><strong>${(D.ARMOR_ITEMS.find((a) => a.id === h.armor.boots) || {}).name || '-'}</strong></li>
          </ul>
        </div>
      </div>
    `;
    const dlg = document.getElementById('sheet-dialog');
    dlg.returnValue = '';
    dlg.showModal();
  }

  // --- PEŁNY EKRAN POZIOMY NA TELEFONACH ---
  async function toggleLandscapeFullscreen() {
    window.SFX.click();
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        if (screen.orientation && typeof screen.orientation.lock === 'function') {
          await screen.orientation.lock('landscape').catch(() => {});
        }
      } else {
        await document.exitFullscreen();
      }
    } catch (_) {
      // Niektóre przeglądarki mobilne (np. iOS Safari) ograniczają Fullscreen API — gra nadal wypełnia 100dvh
    }
  }

  // --- PODPIĘCIE ZDARZEŃ UI I KLAWIATURY ---
  function bindEvents() {
    // Wygląd w kreatorze
    const bindCycle = (prevId, nextId, prop, arr) => {
      document.getElementById(prevId).addEventListener('click', () => {
        window.SFX.click();
        state[prop] = (state[prop] - 1 + arr.length) % arr.length;
        syncCreatorAppearance();
      });
      document.getElementById(nextId).addEventListener('click', () => {
        window.SFX.click();
        state[prop] = (state[prop] + 1) % arr.length;
        syncCreatorAppearance();
      });
    };

    bindCycle('skin-prev', 'skin-next', 'skinIdx', D.SKIN_TONES);
    bindCycle('hair-prev', 'hair-next', 'hairIdx', D.HAIR_STYLES);
    bindCycle('beard-prev', 'beard-next', 'beardIdx', D.BEARD_STYLES);
    bindCycle('hcol-prev', 'hcol-next', 'hairColIdx', D.HAIR_COLORS);

    document.getElementById('input-hero-name').addEventListener('input', (e) => {
      state.hero.name = e.target.value.trim() || 'Maksymus';
    });

    document.getElementById('btn-random-hero').addEventListener('click', randomizeHero);

    document.getElementById('btn-start-career').addEventListener('click', () => {
      state.hero.name = document.getElementById('input-hero-name').value.trim() || 'Maksymus';
      if (state.creatorPoints > 0) {
        state.hero.skillPoints += state.creatorPoints;
        state.creatorPoints = 0;
      }
      window.SFX.fanfare();
      generateDuelOpponents();
      setScreen('town');
      renderTownWorkspace();
    });

    // Nawigacja miasta
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.SFX.click();
        state.townTab = btn.dataset.tab;
        renderTownWorkspace();
      });
    });

    // Przyciski walki
    document.getElementById('act-step-back').addEventListener('click', () => {
      playerAction((done) => executeMove(state.combat.player, state.combat.enemy, 'back', done));
    });
    document.getElementById('act-step-fwd').addEventListener('click', () => {
      playerAction((done) => executeMove(state.combat.player, state.combat.enemy, 'fwd', done));
    });
    document.getElementById('act-charge').addEventListener('click', () => {
      playerAction((done) => executeMove(state.combat.player, state.combat.enemy, 'charge', done));
    });

    document.getElementById('act-quick').addEventListener('click', () => {
      playerAction((done) => executeMelee(state.combat.player, state.combat.enemy, 'quick', done));
    });
    document.getElementById('act-normal').addEventListener('click', () => {
      playerAction((done) => executeMelee(state.combat.player, state.combat.enemy, 'normal', done));
    });
    document.getElementById('act-power').addEventListener('click', () => {
      playerAction((done) => executeMelee(state.combat.player, state.combat.enemy, 'power', done));
    });

    document.getElementById('act-ranged').addEventListener('click', () => {
      playerAction((done) => executeRanged(state.combat.player, state.combat.enemy, done));
    });
    document.getElementById('act-taunt').addEventListener('click', () => {
      playerAction((done) => executeTaunt(state.combat.player, state.combat.enemy, done));
    });
    document.getElementById('act-magic').addEventListener('click', () => toggleSubTray('magic'));
    document.getElementById('act-potions').addEventListener('click', () => toggleSubTray('potions'));
    document.getElementById('act-rest').addEventListener('click', () => {
      playerAction((done) => executeRest(state.combat.player, done));
    });

    // Dialog zakończenia walki
    document.getElementById('result-dialog').addEventListener('close', () => {
      document.getElementById('result-dialog').returnValue = '';
      state.combat = null;
      setScreen('town');
      renderTownWorkspace();
    });

    // Pasek narzędzi
    document.getElementById('btn-open-sheet').addEventListener('click', openGladiatorSheet);
    document.getElementById('btn-sound-toggle').addEventListener('click', () => {
      const muted = window.SFX.toggleMute();
      document.getElementById('sound-icon').textContent = muted ? '🔇' : '🔊';
    });
    document.getElementById('btn-fullscreen').addEventListener('click', toggleLandscapeFullscreen);

    // Baner pionowy na telefonie
    document.getElementById('btn-portrait-fullscreen').addEventListener('click', () => {
      document.getElementById('portrait-helper').classList.add('dismissed');
      toggleLandscapeFullscreen();
    });
    document.getElementById('btn-dismiss-portrait').addEventListener('click', () => {
      document.getElementById('portrait-helper').classList.add('dismissed');
    });

    // Skróty klawiaturowe dla przeglądarek desktopowych
    window.addEventListener('keydown', (e) => {
      if (state.screen !== 'arena' || document.querySelector('dialog[open]')) return;
      const key = e.key.toLowerCase();
      const map = {
        a: 'act-step-back',
        arrowleft: 'act-step-back',
        d: 'act-step-fwd',
        arrowright: 'act-step-fwd',
        w: 'act-charge',
        arrowup: 'act-charge',
        '1': 'act-quick',
        '2': 'act-normal',
        '3': 'act-power',
        r: 'act-ranged',
        t: 'act-taunt',
        m: 'act-magic',
        p: 'act-potions',
        ' ': 'act-rest'
      };
      const btnId = map[key];
      if (btnId) {
        const btn = document.getElementById(btnId);
        if (btn && !btn.disabled) {
          e.preventDefault();
          btn.click();
        }
      }
    });
  }

  // --- PĘTLA RENDEROWANIA 60 FPS ---
  let lastTime = performance.now();
  function mainLoop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const timeSec = now / 1000;

    window.Renderer.updateEffects(dt);

    if (state.screen === 'creator') {
      window.Renderer.drawPreview(document.getElementById('creator-canvas'), state.hero, timeSec);
    } else if (state.screen === 'town') {
      window.Renderer.drawPreview(document.getElementById('town-preview-canvas'), state.hero, timeSec);
    } else if (state.screen === 'arena' && state.combat) {
      if (state.combat.player.tauntTimer > 0) state.combat.player.tauntTimer -= dt;
      if (state.combat.enemy.tauntTimer > 0) state.combat.enemy.tauntTimer -= dt;
      window.Renderer.drawArena(document.getElementById('arena-canvas'), state, timeSec);
    }

    requestAnimationFrame(mainLoop);
  }

  // Start gry
  syncCreatorAppearance();
  renderCreatorStats();
  bindEvents();
  requestAnimationFrame(mainLoop);
})();
