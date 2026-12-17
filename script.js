function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');
}

function goHome() {
  document.querySelectorAll('input').forEach(i => i.value = '');
  document.querySelectorAll('select').forEach(s => s.selectedIndex = 0);
  showScreen('main');
}

function calculate(screen) {
  let data = {};

  if (screen === 'alkCal') {
    data = {
      pool: document.getElementById('acPool').value,
      ph: document.getElementById('acPh').value,
      alk: document.getElementById('acAlk').value,
      cal: document.getElementById('acCal').value,
      cya: document.getElementById('acCya').value,
      temp: document.getElementById('acTemp').value
    };
  } else if (screen === 'chlorineInc') {
    data = {
      pool: document.getElementById('ciPool').value,
      ci: document.getElementById('ciInput').value,
      target: document.getElementById('tciInput').value,
      calconc: document.getElementById('concInput').value,
      bleachconc: document.getElementById('bleachInput').value
    };
  } else if (screen === 'chlorineDec') {
    data = {
      pool: document.getElementById('cdPool').value,
      cd: document.getElementById('cdInput').value,
      target: document.getElementById('tcdInput').value
    };
  } else if (screen === 'cyaInc') {
    data = {
      pool: document.getElementById('cyaPool').value,
      cya: document.getElementById('cyaInput').value,
      target: document.getElementById('tCyaInput').value
    };
  } else if (screen === 'phInc') {
    data = {
      pool: document.getElementById('phIncPool').value,
      ph: document.getElementById('phIncInput').value,
      target: document.getElementById('targetPIncInput').value
    };
  } else if (screen === 'phDec') {
    data = {
      pool: document.getElementById('phDecPool').value,
      ph: document.getElementById('phDecInput').value,
      target: document.getElementById('targetPDecInput').value
    };
  }

  const response = calculatePool(screen, data);
  document.getElementById('resultsHeader').innerText = response.pool;
  document.getElementById('resultsContent').innerText = response.result;
  showScreen('results');
}

// Calculations
function calculatePool(screen, data) {
  switch (screen) {
    case 'alkCal':
      return meow(data);
    case 'chlorineInc':
      return cimeow(data);
    case 'chlorineDec':
      return cdmeow(data);
    case 'cyaInc':
      return cyameow(data);
    case 'phInc':
      return pimeow(data);
    case 'phDec':
      return phdecmeow(data);
    default:
      return { pool: '', result: 'Invalid calculation type.' };
  }
}

// pH decrease
function phdecmeow(data) {
  var pool = data.pool;
  var ph = Number(data.ph) || 0;
  var target = Number(data.target) || 0;
  var phdiff = ph - target;
  var phdec1 = muriadd(phdiff, pool);
  var str = phdectodo(phdec1, phdiff, target);
  return { pool: pool, result: str };
}

function muriadd(diff, pool) {
  if (diff <= 0) return 0;
  var muri = 0;
  if (pool === "Lap") muri = diff * 280.8 / 0.2;
  else if (pool === "Leisure") muri = diff * 168 / 0.2;
  else if (pool === "Upper") muri = diff * 186 / 0.2;
  else if (pool === "Lower") muri = diff * 10.32 / 0.2;
  return Math.floor(muri * Math.pow(10, 2)) / Math.pow(10, 2);
}

function phdectodo(muri, diff, target) {
  var muri2 = Math.floor((muri / 16) * Math.pow(10, 2)) / Math.pow(10, 2);
  var diff5 = Math.round(diff * 25);
  return "To decrease the pH back down to " + target + ", you will need to add " + muri + " oz, or " + muri2 + " pounds, of muriatic acid. Please note that this will decrease the alkalinity by " + diff5 + " ppm.";
}

// pH increase
function pimeow(data) {
  var pool = data.pool;
  var ph = Number(data.ph) || 0;
  var target = Number(data.target) || 0;
  var phdiff = target - ph;
  var sodaash = sodaashcalc(phdiff, pool);
  var str = pitodo(sodaash, phdiff, target);
  return { pool: pool, result: str };
}

function sodaashcalc(diff, pool) {
  if (diff <= 0) return 0;
  var soda = 0;
  if (pool === "Lap") soda = diff * 140.4 / 0.2;
  else if (pool === "Leisure") soda = diff * 84 / 0.2;
  else if (pool === "Upper") soda = diff * 93 / 0.2;
  else if (pool === "Lower") soda = diff * 5.16 / 0.2;
  return Math.floor(soda * Math.pow(10, 2)) / Math.pow(10, 2);
}

function pitodo(soda, diff, target) {
  var soda2 = Math.floor((soda / 16) * Math.pow(10, 2)) / Math.pow(10, 2);
  var diff5 = Math.round(diff * 25);
  return "To increase the pH back up to " + target + ", you will need to add " + soda + " oz, or " + soda2 + " pounds, of soda ash. Please note that this will increase the alkalinity by " + diff5 + " ppm.";
}

// Chlorine increase
function cimeow(data) {
  var pool = data.pool;
  var ci = Number(data.ci) || 0;
  var target = Number(data.target) || 0;
  var calconc = Number(data.calconc) || 0;
  var bleachconc = Number(data.bleachconc) || 0;
  var cidiff = target - ci;
  var calhy = calhycalc(cidiff, pool, calconc);
  var sodhy = sodhycalc(cidiff, pool, bleachconc);
  var str = citodo(calhy, sodhy, calconc, bleachconc, target);
  return { pool: pool, result: str };
}

function citodo(calhy, sodhy, calconc, bleachconc, target) {
  var str = "To increase the free chlorine ppm, you can either add granular chlorine (calcium hypochlorite) or bleach (sodium hypochlorite).\n\n";
  var cal2 = Math.floor((calhy / 16) * Math.pow(10, 2)) / Math.pow(10, 2);
  var sod2 = Math.floor((sodhy / 16) * Math.pow(10, 2)) / Math.pow(10, 2);
  str += "You can add " + calhy + " oz, or " + cal2 + " pounds, of " + calconc + "% granular chlorine to bring the chlorine level back up to " + target + " ppm.\n\n";
  str += "Alternatively, you can add " + sodhy + " oz, or " + sod2 + " pounds, of " + bleachconc + "% bleach to bring the chlorine level back up to " + target + " ppm.";
  return str;
}

function calhycalc(diff, pool, conc) {
  if (diff <= 0 || conc === 0) return 0;
  var calhy = 0;
  if (pool === "Lap") calhy = diff * 234000 * 0.13344 / conc;
  else if (pool === "Leisure") calhy = diff * 140000 * 0.13344 / conc;
  else if (pool === "Upper") calhy = diff * 155000 * 0.13344 / conc;
  else if (pool === "Lower") calhy = diff * 8600 * 0.13344 / conc;
  return Math.floor(calhy * Math.pow(10, 2)) / Math.pow(10, 2);
}

function sodhycalc(diff, pool, conc) {
  if (diff <= 0 || conc === 0) return 0;
  var sodhy = 0;
  if (pool === "Lap") sodhy = diff * 234000 * 0.113 / conc;
  else if (pool === "Leisure") sodhy = diff * 140000 * 0.113 / conc;
  else if (pool === "Upper") sodhy = diff * 155000 * 0.113 / conc;
  else if (pool === "Lower") sodhy = diff * 8600 * 0.113 / conc;
  return Math.floor(sodhy * Math.pow(10, 2)) / Math.pow(10, 2);
}

// Chlorine decrease
function cdmeow(data) {
  var pool = data.pool;
  var cd = Number(data.cd) || 0;
  var target = Number(data.target) || 0;
  var cddiff = cd - target;
  var thio = thiocalc(cddiff, pool);
  var str = cdtodo(cd, cddiff, thio, target);
  return { pool: pool, result: str };
}

function thiocalc(diff, pool) {
  if (diff <= 0) return 0;
  var thio = 0;
  if (pool === "Lap") thio = diff * 60.84;
  else if (pool === "Leisure") thio = diff * 36.4;
  else if (pool === "Upper") thio = diff * 40.3;
  else if (pool === "Lower") thio = diff * 2.236;
  return Math.floor(thio * Math.pow(10, 2)) / Math.pow(10, 2);
}

function cdtodo(cd, diff, thio, target) {
  var thio2 = Math.floor((thio / 16) * Math.pow(10, 2)) / Math.pow(10, 2);
  var result = "Your chlorine is " + cd + " ppm, which is " + diff + " ppm above your target of " + target + " ppm. To lower your chlorine level, please add " + thio + " ounces, or " + thio2 + " pounds, of sodium thiosulfate.\n\n";
  result += "Sodium thiosulfate can change the free chlorine ppm very rapidly. Please measure precisely and be very careful not to use too much.";
  return result;
}

// Cyanuric acid increase
function cyameow(data) {
  var pool = data.pool;
  var cya = Number(data.cya) || 0;
  var target = Number(data.target) || 0;
  var cyadiff = target - cya;
  var cyaadd = cyaaddcalc(cyadiff, pool);
  var str = cyatodo(cyaadd, target);
  return { pool: pool, result: str };
}

function cyaaddcalc(diff, pool) {
  if (diff <= 0) return 0;
  var cya = 0;
  if (pool === "Upper") cya = diff * 201.5 / 10;
  else if (pool === "Lower") cya = diff * 11.18 / 10;
  return Math.floor(cya * Math.pow(10, 2)) / Math.pow(10, 2);
}

function cyatodo(cya, target) {
  var cya2 = Math.floor((cya / 16) * Math.pow(10, 2)) / Math.pow(10, 2);
  var str = "To increase the cyanuric acid ppm to " + target + ", you will need to add " + cya + " oz, or " + cya2 + " pounds, of cyanuric acid. Put the cyanuric in a skimmer; please do not dump it directly in the pool. Cyanuric hates dissolving, and if you dump it directly in the pool, you will probably have to brush the pool a lot tomorrow.";
  str += "\n\nPlease talk to Brittnie/Rachael/Amir before putting cyanuric acid in. They may not want you to.";
  return str;
}

// CSI calculations
function meow(data) {
  var pool = data.pool;
  var ph = Number(data.ph) || 0;
  var alk = Number(data.alk) || 0;
  var cya = Number(data.cya) || 0;
  var cal = Number(data.cal) || 0;
  var temp = Number(data.temp) || 0;

  alk -= (cya / 3);
  alk = Math.round(alk);

  var af = 0.0135 + 0.4329 * Math.log(alk > 0 ? alk : 1);
  var cf = -0.3865 + 0.4329 * Math.log(cal > 0 ? cal : 1);
  var tf = -2.6833 + 0.762 * Math.log(temp > 0 ? temp : 1);
  var csi = ph + tf + cf + af - 12.2;
  csi = Math.floor(csi * Math.pow(10, 3)) / Math.pow(10, 3);

  var res = (csi > -0.05) ? highcsi(csi) : lowcsi(csi, ph, tf, af, cf, alk, cal, pool);
  return { pool: pool, result: res };
}

function highcsi(csi) {
  if (csi > -0.05 && csi < 0.05) {
    return "Your CSI for this pool is " + csi + ", which is very close to the target of 0. You do not need to add any chemicals to this pool.";
  } else if (csi > 0.3) {
    return "Your CSI is " + csi + ", which is too high. To fix this, you must backwash the pool 1-2 times over the next few days to lower the calcium hardness/alkalinity and bring the CSI back down. Do not add any chemicals without Peter's/Brittnie's/your superior's approval, especially bicarbonate.";
  } else {
    return "Your CSI is " + csi + ", which is in range, but on the higher side. Consider backwashing the pool 1-2 times over the next few days to lower the calcium hardness/alkalinity and bring the CSI back down. You should not add bicarbonate unless you are specifically instructed to by Peter/Brittnie/your superior.";
  }
}

function lowcsi(csi, ph, tf, af, cf, alk, cal, pool) {
  var str = "";
  var descal2 = Math.min(400, descal(ph, tf, af));
  var desalk2 = Math.min(100, desalk(ph, tf, cf));

  if (csi < -0.3) {
    str += "Your CSI is " + csi + ", which is too low. To fix this, you have two options - ONLY CHOOSE ONE.";
  } else {
    str += "Your CSI for " + pool + " is " + csi + ", which is in range, but low-ish. If you would like to fix this, you have two options - ONLY CHOOSE ONE.";
  }

  str += "\n\nFirst, you can add only bicarbonate. ";
  var alkdiff = desalk2 - alk;
  var bagsalk = calcalk(alkdiff, pool);

  if (pool === "Lower") {
    str += " Please add " + bagsalk + " pounds of bicarbonate to the pool.";
  } else {
    str += " Please add " + bagsalk + " bags of bicarbonate to the pool.";
  }

  var lbs3 = 0;
  if (pool === "Lap") lbs3 = Math.floor(bagsalk * 15 * 100) / 100;
  else if (pool === "Leisure" || pool === "Upper") lbs3 = Math.floor(bagsalk * 25 * 100) / 100;
  else if (pool === "Lower") lbs3 = Math.floor((bagsalk * 10 / 1.2) * 100) / 100;
  str += " This will raise the alkalinity by " + lbs3 + " ppm.";

  str += "\n\nAlternatively, you can add both calcium chloride and bicarbonate. Please be warned that calcium generates a LOT of heat when dissolving, so wear appropriate PPE.";

  var caldiff = descal2 - cal;
  var lbscal = calccal(caldiff, pool);

  if (pool === "Lower") {
    str += " Add " + lbscal + " pounds of calcium chloride to the pool.";
  } else {
    str += " Add " + lbscal + " bags of calcium chloride to the pool.";
  }

  var lbs = 0;
  if (pool === "Lap") lbs = Math.round(lbscal * 500 / 21.06);
  else if (pool === "Leisure") lbs = Math.round(lbscal * 500 / 12.6);
  else if (pool === "Upper") lbs = Math.round(lbscal * 500 / 13.95);
  else if (pool === "Lower") lbs = Math.round(lbscal * 10 / 0.774);
  str += " This will raise the calcium hardness by " + lbs + " ppm.";

  var alk2 = Math.min(100, addalk(ph, tf, cal, pool, lbscal));
  var alkdiff2 = alk2 - alk;
  var bagsalk2 = calcalk(alkdiff2, pool);

  if (pool === "Lower") {
    str += " Additionally (at least 12 hours later), add " + bagsalk2 + " pounds of bicarbonate.";
  } else {
    str += " Additionally (at least 12 hours later), add " + bagsalk2 + " bags of bicarbonate.";
  }

  var lbs2 = 0;
  if (pool === "Lap") lbs2 = Math.floor(bagsalk2 * 15 * 100) / 100;
  else if (pool === "Leisure" || pool === "Upper") lbs2 = Math.floor(bagsalk2 * 25 * 100) / 100;
  else if (pool === "Lower") lbs2 = Math.floor((bagsalk2 * 10 / 1.2) * 100) / 100;
  str += " This will raise the alkalinity by " + lbs2 + " ppm.";

  return str;
}

function descal(ph, tf, af) {
  var descf2 = (12.2 - ph - tf - af + 0.3865) / 0.4329;
  return Math.round(Math.pow(Math.E, descf2));
}

function desalk(ph, tf, cf) {
  var desalk2 = (12.2 - ph - tf - cf - 0.0135) / 0.4329;
  return Math.round(Math.pow(10, 0) * Math.pow(Math.E, desalk2));
}

function calcalk(diff, pool) {
  if (pool === "Lap") return Math.floor(Math.min(Math.round(diff / 15), 2));
  if (pool === "Leisure" || pool === "Upper") return Math.floor(Math.min(Math.round(diff / 25), 2));
  if (pool === "Lower") return Math.min(Math.floor((diff * 1.2 / 10) * 1000) / 1000, 10);
  return 0;
}

function addalk(ph, tf, cal, pool, bags) {
  var cal2 = 0;
  if (pool === "Lap") cal2 = cal + bags * (50 / 21.06) * 10;
  else if (pool === "Leisure") cal2 = cal + bags * (50 / 12.6) * 10;
  else if (pool === "Upper") cal2 = cal + bags * (50 / 13.95) * 10;
  else if (pool === "Lower") cal2 = cal + bags / 0.774 * 10;
  var cf = -0.3865 + 0.4329 * Math.log(cal2 > 0 ? cal2 : 1);
  return desalk(ph, tf, cf);
}

function calccal(diff, pool) {
  if (pool === "Lap") return Math.floor(Math.min(Math.floor((diff * 21.06 / 500) * 100) / 100, 2));
  if (pool === "Leisure") return Math.floor(Math.min(Math.floor((diff * 12.6 / 500) * 100) / 100, 2));
  if (pool === "Upper") return Math.floor(Math.min(Math.floor((diff * 13.95 / 500) * 100) / 100, 2));
  if (pool === "Lower") return Math.min(Math.floor((diff * 0.774 / 10) * 100) / 100, 10);
  return 0;
}
