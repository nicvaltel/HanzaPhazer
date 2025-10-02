module Game.Events where

import Prelude
import Effect (Effect)
import Effect.Ref (Ref, new, modify_, read, write)

type Event = String

-- Очередь событий
type EventQueue = Ref (Array Event)

-- Создать новую очередь
newQueue :: Effect EventQueue
newQueue = new []

-- Добавить событие
pushEvent :: EventQueue -> Event -> Effect Unit
pushEvent ref ev =
  modify_ (\es -> es <> [ev]) ref

-- Извлечь и очистить все события
popAll :: EventQueue -> Effect (Array Event)
popAll ref = do
  es <- read ref
  write [] ref
  pure es
