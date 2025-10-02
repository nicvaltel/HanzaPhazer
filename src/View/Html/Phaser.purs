module View.Html.Phaser where


import Prelude

import Control.Promise (Promise, toAffE)
import Effect (Effect)
import Effect.Aff (Aff)
import Unsafe.Coerce (unsafeCoerce)



foreign import _startGame :: Effect Unit
foreign import _registerCallback :: (String -> Effect Unit) -> Effect Unit


startGame :: Effect Unit
startGame = _startGame

registerCallback :: (String -> Effect Unit) -> Effect Unit
registerCallback = _registerCallback