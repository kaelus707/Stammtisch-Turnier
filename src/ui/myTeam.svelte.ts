const KEY = 'stammtisch-team-filter';

function load(): string {
  try {
    return localStorage.getItem(KEY) ?? '';
  } catch {
    return '';
  }
}

class MyTeam {
  #name = $state(load());
  get name(): string {
    return this.#name;
  }
  set name(v: string) {
    this.#name = v;
    try {
      if (v) localStorage.setItem(KEY, v);
      else localStorage.removeItem(KEY);
    } catch {
      // Speicher gesperrt (z. B. privater Modus): Auswahl gilt nur für diese Sitzung
    }
  }
}

// Gewähltes Team, geteilt von allen Ansichten. Existiert es nicht in den Daten, passt schlicht nichts.
export const myTeam = new MyTeam();
