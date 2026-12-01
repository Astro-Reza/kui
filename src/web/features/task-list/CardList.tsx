import type { Route } from "next";
import { TaskCard } from "../../design-system";
import { categoryLabel, formatDueOn, type ListCard } from "./model";
import styles from "./TaskList.module.css";

interface CardListProps {
  readonly cards: readonly ListCard[];
  readonly taskHref: (id: string) => Route;
}

export function CardList({ cards, taskHref }: CardListProps) {
  return (
    <ul className={styles["cards"]}>
      {cards.map((card) => (
        <li key={card.id}>
          <TaskCard
            title={card.title}
            href={taskHref(card.id)}
            date={formatDueOn(card.dueOn)}
            meta={categoryLabel[card.category]}
          />
        </li>
      ))}
    </ul>
  );
}
