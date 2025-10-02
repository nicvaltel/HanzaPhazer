module RunMinimalGame where


import Prelude

import Data.Foldable (elem, traverse_)
import Data.List.Types (List(..), (:))
import Data.Maybe (Maybe(..))
import Data.Number (pi)
import Data.Time.Duration (Milliseconds(..))
import Effect (Effect)
import Effect.Aff (Aff, launchAff, launchAff_)
import Effect.Aff as Aff
import Effect.Class (liftEffect)
import Effect.Console (log)
import Effect.Ref (Ref, new, read, write, modify_)
import Unsafe.Coerce (unsafeCoerce)
import View.Html.Phaser (startGame)

type XY = { x :: Number, y :: Number }

type GameState =
  { rotation :: Number
  , outMsg :: List String
  }

type UserInput =
  { mouseClick :: Maybe XY
  , mouseClickOnObject :: List String
  }

emptyUserInput :: UserInput
emptyUserInput =
  { mouseClick : Nothing
  , mouseClickOnObject : Nil
  }

initialGameState :: GameState
initialGameState = 
  { rotation: 0.0
  , outMsg : Nil 
  }


gameLoop :: Ref UserInput -> GameState -> Aff Unit
gameLoop inputRef gameState = do
  Aff.delay (Milliseconds 16.0) -- ~60 FPS, ждем немного
  -- input <- getUserInput inputRef
  -- let newState = processGameLogic input gameState
  -- liftEffect $ renderGameState newState
  let newState = gameState
  gameLoop inputRef newState


runMinimalGame :: Effect Unit
runMinimalGame = do
  startGame
  -- launchAff_ do
  --   inputRef <- liftEffect $ new emptyUserInput    
  --   -- app <- startGame
  --   gameLoop inputRef initialGameState
  