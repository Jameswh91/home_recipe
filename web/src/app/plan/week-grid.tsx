import { MEALS, type PlanDay, type PlanEntry, type WeekPlan } from "@/lib/plan";
import { formatDayParts } from "@/lib/week";

const minutes = (e: PlanEntry) => {
  const total = (e.prep_minutes ?? 0) + (e.cook_minutes ?? 0);
  return total ? `${total} min` : null;
};

function Entry({ entry }: { entry: PlanEntry }) {
  const meta = [minutes(entry), entry.kcal_per_serving ? `${entry.kcal_per_serving} kcal` : null].filter(Boolean);
  return (
    <li className="entry">
      <span className="recipe">{entry.recipe_name}</span>
      {meta.length > 0 && <span className="meta">{meta.join(" · ")}</span>}
      {entry.portions.length > 0 && (
        <span className="portions">
          {entry.portions.map((p) => (
            <span key={p.person} className="chip">{p.person} ×{p.servings}</span>
          ))}
        </span>
      )}
      {entry.notes && <span className="meta">{entry.notes}</span>}
    </li>
  );
}

function Totals({ day }: { day: PlanDay }) {
  if (!day.kcal_by_person.length) return null;
  return (
    <div className="totals">
      {day.kcal_by_person.map((t) => {
        const pct = t.target ? Math.min(100, (t.kcal / t.target) * 100) : null;
        const over = t.target !== null && t.kcal > t.target * 1.1;
        return (
          <div key={t.person} className="person-total">
            <div className="pt-row">
              <span className="pt-name">{t.person}</span>
              <span className="pt-kcal">
                {t.kcal.toLocaleString("en-GB")}
                {t.target ? <span className="of"> / {t.target.toLocaleString("en-GB")}</span> : null} kcal
                {t.entries_missing_kcal > 0 && " *"}
              </span>
            </div>
            {pct !== null && t.target && (
              <div
                className="meter"
                role="meter"
                aria-label={`${t.person} calories`}
                aria-valuemin={0}
                aria-valuemax={t.target}
                aria-valuenow={t.kcal}
                data-over={over ? "" : undefined}
              >
                <span style={{ width: `${pct}%` }} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function WeekGrid({ plan, today }: { plan: WeekPlan; today: string }) {
  const understated = plan.days.some((d) => d.kcal_by_person.some((t) => t.entries_missing_kcal > 0));
  return (
    <div className="week">
      {plan.days.map((day) => {
        const { weekday, date } = formatDayParts(day.date);
        return (
          <section key={day.date} className={`day${day.date === today ? " today" : ""}`}>
            <header className="day-head">
              <h2>
                <span className="dow">{weekday}</span>
                <span className="dom">{date}</span>
              </h2>
              {day.date === today && <span className="today-badge">Today</span>}
            </header>
            {MEALS.map((meal) => (
              <div key={meal} className="slot" data-meal={meal}>
                <h3>{meal}</h3>
                {day.meals[meal].length ? (
                  <ul>{day.meals[meal].map((e) => <Entry key={e.id} entry={e} />)}</ul>
                ) : (
                  <p className="empty">—</p>
                )}
              </div>
            ))}
            <Totals day={day} />
          </section>
        );
      })}
      {understated && <p className="muted">* Some recipes have no kcal on record, so this total is understated.</p>}
    </div>
  );
}
