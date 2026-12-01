import { useEffect } from 'react'
import { GameCanvas } from './scene/GameCanvas'
import { BriefingScreen } from './ui/BriefingScreen'
import { HUD } from './ui/HUD'
import { IntroScreen } from './ui/IntroScreen'
import {
  GameOverOverlay,
  PauseOverlay,
  ReunionOverlay,
  StageClearOverlay,
} from './ui/Overlays'
import { TitleScreen } from './ui/TitleScreen'
import { TouchControls } from './ui/TouchControls'
import { useGame } from './useGame'
import './game.css'

export function GameRoot() {
  const game = useGame()

  useEffect(() => {
    document.title = 'Kashu ❤️ Dan: Distance Can’t Catch Us'
  }, [])

  const playingLike =
    game.phase === 'playing' ||
    game.phase === 'paused' ||
    game.phase === 'stageClear' ||
    game.phase === 'gameover' ||
    game.phase === 'reunion'

  return (
    <div className="kashu-dan-game">
      {game.phase === 'title' && (
        <TitleScreen
          progress={game.progress}
          prefs={game.prefs}
          onPick={game.beginWithCharacter}
          onToggleMute={game.toggleMute}
          onToggleMotion={game.toggleReducedMotion}
        />
      )}

      {game.phase === 'intro' && game.character && (
        <IntroScreen character={game.character} onContinue={game.continueFromIntro} />
      )}

      {game.phase === 'briefing' && game.character && (
        <BriefingScreen
          character={game.character}
          onStart={() => game.startRun(1)}
          onBack={game.backToTitle}
        />
      )}

      {playingLike && game.snapshot && game.character && (
        <section className="play-shell" aria-label="Game view">
          <GameCanvas
            snapshot={game.snapshot}
            stage={game.stage}
            character={game.character}
            reducedMotion={game.prefs.reducedMotion}
            reunion={game.phase === 'reunion'}
            onWebglFail={() => game.setWebglOk(false)}
          />

          {(game.phase === 'playing' || game.phase === 'paused') && (
            <HUD
              snapshot={game.snapshot}
              stage={game.stage}
              muted={game.prefs.muted}
              onPause={game.pause}
              onToggleMute={game.toggleMute}
            />
          )}

          <TouchControls
            visible={game.phase === 'playing'}
            onCommand={game.onCommand}
          />

          {game.phase === 'paused' && (
            <PauseOverlay
              onResume={game.resume}
              onRestart={game.restartRun}
              onTitle={game.backToTitle}
              muted={game.prefs.muted}
              reducedMotion={game.prefs.reducedMotion}
              onToggleMute={game.toggleMute}
              onToggleMotion={game.toggleReducedMotion}
            />
          )}

          {game.phase === 'stageClear' && (
            <StageClearOverlay
              stage={game.stage}
              snapshot={game.snapshot}
              onContinue={game.continueNextStage}
            />
          )}

          {game.phase === 'gameover' && (
            <GameOverOverlay
              snapshot={game.snapshot}
              stage={game.stage}
              onRetry={game.restartRun}
              onTitle={game.backToTitle}
            />
          )}

          {game.phase === 'reunion' && (
            <ReunionOverlay
              character={game.character}
              snapshot={game.snapshot}
              musicBlocked={game.musicBlocked}
              onPlayAgain={game.restartRun}
              onTitle={game.backToTitle}
              onRetryMusic={() => {
                void game.retryMusic()
              }}
            />
          )}
        </section>
      )}
    </div>
  )
}
