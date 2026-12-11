import { Component, ElementRef, ViewChild, HostListener, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { QuestService } from './services/quest.service';


type Screen = 'envelope' | 'journey' | 'welcome' | 'map' | 'game' | 'final';
type EnvelopeState = 'closed' | 'open' | 'reading';
type GameId = 'cups' | 'balloons' | 'wheel' | 'claw';

type ArcadeBalloon = {
  id: number;
  x: number;
  y: number;
  color: string;
  expiresAt: number;
  hit: boolean;
  popping: boolean;
  riseDuration: number;
  riseDistance: number;
  swayDuration: number;
};

type ClawPrize = {
  id: number;
  emoji: string;
  name: string;
  message: string;
  x: number;
  y: number;
  collected: boolean;
};

type ClawDirection = 'left' | 'right';

type ClawPhase =
  | 'aiming'
  | 'descending'
  | 'closing'
  | 'lifting'
  | 'dropping'
  | 'transporting'
  | 'releasing'
  | 'won'
  | 'lost';

type DartShot = {
  id: number;
  x: number;
  y: number;
  fromX: number;
  fromY: number;
  midX: number;
  midY: number;
  angle: number;
};

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.component.html'
})
export class AppComponent implements OnDestroy {
  screen: Screen = 'envelope';
  envState: EnvelopeState = 'closed';
  readonly sparks = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    const d = 150 + (i % 3) * 45;
    return { x: Math.round(Math.cos(a) * d), y: Math.round(Math.sin(a) * d * .7), delay: (i % 5) * 40 };
  });
  game: GameId | null = null;
  
  result = '';
  soundOn = true;
  private backgroundMusic: HTMLAudioElement | null = null;
  private birthdayMusic: HTMLAudioElement | null = null;
  private musicFadeTimer: ReturnType<typeof setInterval> | null = null;
  private cakeMusicStarted = false;
  spinning = false;
  wheelRotation = 0;
  wheelOutcomeMessage = '';
  wheelWon = false;
  readonly wheelSegments = [
    { label: 'UNE ÉTOILE POUR TOI', message: 'Une étoile rien que pour toi. Continue de briller à ta manière. ✨', losing: false },
    { label: 'DOUCEUR À L’INFINI', message: 'Tu rends les journées un peu plus douces, juste en étant toi. 💗', losing: false },
    { label: 'BRILLE TOUJOURS', message: 'N’oublie jamais à quel point tu peux illuminer une pièce. 🌟', losing: false },
    { label: 'UN VŒU MAGIQUE', message: 'Fais un vœu : aujourd’hui, le royaume est de ton côté. 💫', losing: false },
    { label: 'TON SOURIRE EN OR', message: 'Garde ce sourire qui rend les petits moments précieux. ☀️', losing: false },
    { label: 'TU MÉRITES LE MEILLEUR', message: 'Tu mérites plein de belles surprises et de bonheur. 🎀', losing: false },
    { label: 'PLUIE DE BONHEUR', message: 'Que cette nouvelle année t’apporte mille raisons de rire. 🌸', losing: false },
    { label: 'OUPS… RETENTE !', message: 'Oups, la roue fait sa difficile… Essaie encore, la magie n’a pas dit son dernier mot ! 🙃', losing: true }
  ];
  menuOpen = false;

  // Confettis de célébration
  confetti: { x: number; dx: number; rot: number; delay: number; dur: number; size: number; color: string }[] = [];
  private confettiTimer: ReturnType<typeof setTimeout> | null = null;
  toastMessage = '';
  private toastTimer: ReturnType<typeof setTimeout> | null = null;
  redeemed = false;
  completionPopupVisible = false;
  castleOpening = false;
  castleLoading = false;
  castleProgress = 0;
  castleLoadingTimer: ReturnType<typeof setInterval> | null = null;
  castleOpeningTimer: ReturnType<typeof setTimeout> | null = null;
  cakeCut = false;
  cakeCutting = false;
  cakeSceneVisible = false;
  castleWelcomeVisible = false;
  castleWelcomeTimer: ReturnType<typeof setTimeout> | null = null;
  cakeSliceReady = false;
  cakeEating = false;
  cakeSliceEaten = false;
  finalLetterVisible = false;
  endingChoiceVisible = false;
  endingCinematic = false;
  endingFrame = 0;
  freePlayMode = false;
  private endingTimer: ReturnType<typeof setInterval> | null = null;
  readonly endingFrames = Array.from({ length: 8 }, (_, index) => `assets/farewell-${String(index + 2).padStart(2, '0')}.jpg`);
  readonly endingCaptions = [
    'Regarde une dernière fois ce royaume que tu as fait vivre… ✨',
    'Même le lapin a du mal à te dire au revoir. 🐰',
    'Les portes du château se referment doucement…',
    'Le royaume garde précieusement le souvenir de ton passage.',
    'Et sous les étoiles, une dernière surprise t’attend…',
    'Joyeux anniversaire, Ngoma ! 💗',
    'Tu connais maintenant la magie que tu laisses derrière toi…',
    'THE END · Merci d’avoir joué. ♡'
  ];
  welcomeLetterOpen = false;
  rewardVisible = false;
  ticketPopupVisible = false;
  ticketPopupTimer: ReturnType<typeof setTimeout> | null = null;
    ticketExchangeVisible = false;
  ticketExchangeTimer: ReturnType<typeof setTimeout> | null = null;
  rewardMessage = "Bien joué ! Tu assures ! ✨";
  readonly ticketReward = 3;

  shellPhase: 'ready' | 'shuffle' | 'guess' | 'reveal' = 'ready';
  shellMessage = 'Observe bien la balle sous un gobelet.';
  readonly cupIds = [0, 1, 2];
  cupPositions = [17, 50, 83];
  movingCupIds: number[] = [];
  ballUnderCup = 1;
  cupBallVisible = true;
  cupsRevealed = false;
  shellSelectedCup: number | null = null;
  shellShuffleTimer: ReturnType<typeof setInterval> | null = null;
  refuseDodges = 0;
  refuseLabel = 'Refuser 🙃';
  refuseMessage = '';
  refuseX = 0;
  refuseY = 0;
  journeyIndex = 0;
  journeyProgress = 0;
  journeyImageChanging = false;
  journeyTimer: ReturnType<typeof setInterval> | null = null;
  readonly journeyDuration = 12000;
  readonly journeyImages = [
    'assets/transition-map.png',
    'assets/transition-bunny.png',
    'assets/transition-cake.png'
  ];
  readonly journeyMessages = [
    { title: 'Ton aventure va commencer…', message: 'Une carte, un peu de magie et un royaume à explorer.', alt: 'Une carte au trésor magique' },
    { title: 'Un petit compagnon t’attend…', message: 'Il sera ton guide. Il prend son travail très au sérieux. 🐰', alt: 'Un lapin blanc dans un coffre de fête' },
    { title: 'Avant tout, place à la fête !', message: 'Aujourd’hui, le royaume célèbre ton anniversaire. 🎂', alt: 'Un grand gâteau entouré de ballons' }
  ];
  readonly choices = {
    balloons: ['🎈', '🎈', '🎈', '🎈', '🎈'],
    claw: ['🧸', '🐱', '🎁', '🐰', '🍓', '🦊']
  };

  constructor(public quest: QuestService) {}

  get bunnyGuideMessage(): string {
    switch (this.game) {
      case 'cups': return 'Coucou Ngoma ! Observe bien la petite balle, puis retrouve sous quel gobelet elle se cache. Tu peux le faire ! 🐰';
      case 'balloons': return 'À toi de jouer ! Éclate les ballons avant qu’ils ne s’envolent. Vise vite, je crois en toi ! 🎈';
      case 'wheel': return 'Fais tourner la grande roue et découvre le petit mot qu’elle a gardé pour toi. Bonne chance ! ✨';
      case 'claw': return 'Déplace la pince au-dessus du cadeau qui te plaît, puis attrape-le. Je croise mes petites pattes ! 🎁';
      default: return 'Bienvenue dans ton royaume ! Suis-moi, je vais tout t’expliquer. ♡';
    }
  }

  get progressPercent(): number {
    return Math.round((this.quest.completedCount / 4) * 100);
  }

  isGameLocked(id: GameId): boolean {
    return !this.freePlayMode && this.quest.isDone(id);
  }

  finishLetterReading(): void {
    this.endingChoiceVisible = true;
    this.tone(880, .18);
  }

  returnToKingdom(): void {
    if (this.endingTimer) window.clearInterval(this.endingTimer);
    this.endingTimer = null;
    this.endingCinematic = false;
    this.endingChoiceVisible = false;
    this.freePlayMode = true;
    this.completionPopupVisible = false;
    this.screen = 'map';
    this.game = null;
    this.menuOpen = false;
    this.showToast('Mode exploration activé ! Joue autant que tu veux, sans gagner de tickets. 🐰');
    this.tone(740, .2);
  }

  quitKingdom(): void {
    this.endingChoiceVisible = false;
    this.endingCinematic = true;
    this.endingFrame = 0;
    this.tone(520, .25);
    if (this.endingTimer) window.clearInterval(this.endingTimer);
    this.endingTimer = window.setInterval(() => {
      if (this.endingFrame < this.endingFrames.length - 1) {
        this.endingFrame++;
        this.tone(520 + this.endingFrame * 45, .12);
      } else {
        if (this.endingTimer) window.clearInterval(this.endingTimer);
        this.endingTimer = null;
      }
    }, window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 900 : 2300);
  }

  goToCastle(): void {
    this.completionPopupVisible = false;
    this.screen = 'map';
    this.game = null;
    this.showToast('Le château est prêt… clique dessus pour entrer ! 🏰');
  }

    openCastle(): void {
    if (
      this.quest.completedCount !== 4 ||
      this.castleOpening ||
      this.castleLoading ||
      this.ticketExchangeVisible
    ) return;

    this.completionPopupVisible = false;

    // Si les tickets ont déjà été échangés, on ouvre directement.
    if (this.redeemed) {
      this.startCastleLoading();
      return;
    }

    // Première étape : les tickets sont aspirés vers le château.
    this.ticketExchangeVisible = true;
    this.tone(740, .2);

    this.ticketExchangeTimer = window.setTimeout(() => {
      this.ticketExchangeVisible = false;
      this.ticketExchangeTimer = null;

      // Échange réel des tickets.
      this.redeemTickets();

      // Deuxième étape : préparation puis ouverture du château.
      this.startCastleLoading();
    }, 2200);
  }

  private startCastleLoading(): void {
    this.castleLoading = true;
    this.castleProgress = 0;
    this.tone(660, .25);

    const startedAt = Date.now();

    this.castleLoadingTimer = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;

      this.castleProgress = Math.min(
        100,
        Math.round((elapsed / 3200) * 100)
      );

      if (elapsed >= 3200) {
        if (this.castleLoadingTimer) {
          window.clearInterval(this.castleLoadingTimer);
        }

        this.castleLoadingTimer = null;
        this.castleProgress = 100;
        this.castleLoading = false;
        this.castleOpening = true;
        this.tone(784, .25);

        this.castleOpeningTimer = window.setTimeout(() => {
          this.cakeCut = false;
          this.cakeCutting = false;
          this.cakeSliceReady = false;
          this.cakeEating = false;
          this.cakeSliceEaten = false;
          this.finalLetterVisible = false;
          this.endingChoiceVisible = false;
          this.endingCinematic = false;
          this.cakeSceneVisible = false;
          this.castleWelcomeVisible = true;

          this.castleOpening = false;
          this.castleOpeningTimer = null;
          this.screen = 'final';

          this.tone(880, .35);
        }, 2400);
      }
    }, 40);
  }

  chooseCake(): void {
    if (!this.castleWelcomeVisible) return;
    this.cakeSceneVisible = true;
    this.switchToBirthdayMusic();
    this.tone(740, .2);
  }

  continueExploring(): void {
    this.cakeSceneVisible = false;
    this.castleWelcomeVisible = false;
    this.screen = 'map';
    this.game = null;
    this.showToast('Le royaume a encore quelques secrets à te montrer ! 🐰');
    this.tone(620, .15);
  }

  cutBirthdayCake(): void {
    if (this.cakeCut || this.cakeCutting) return;

    this.cakeCutting = true;
    this.tone(520, .12);

    window.setTimeout(() => this.tone(680, .12), 420);

    window.setTimeout(() => {
      this.cakeCut = true;
      this.cakeCutting = false;
      this.cakeSliceReady = true;
      this.tone(780, .2);
      window.setTimeout(() => this.tone(988, .22), 140);
      window.setTimeout(() => this.tone(1175, .3), 300);
      this.burstConfetti(36);
    }, 1450);
  }

  eatCakeSlice(): void {
    if (!this.cakeSliceReady || this.cakeEating || this.cakeSliceEaten) return;

    this.cakeEating = true;
    this.tone(620, .12);

    window.setTimeout(() => {
      this.cakeSliceEaten = true;
      this.cakeEating = false;
      this.tone(820, .18);

      window.setTimeout(() => {
        this.finalLetterVisible = true;
        this.tone(920, .35);
        this.burstConfetti(70);
      }, 850);
    }, 1550);
  }

  burstConfetti(count = 48): void {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const colors = ['#f7d99a', '#f2b9cf', '#d9c5f0', '#ff8fb8', '#ffd166', '#9be7d0', '#ffffff'];
    this.confetti = Array.from({ length: count }, () => ({
      x: Math.random() * 100,
      dx: Math.round((Math.random() - .5) * 260),
      rot: Math.round(360 + Math.random() * 720) * (Math.random() < .5 ? -1 : 1),
      delay: Math.round(Math.random() * 350),
      dur: Math.round(2000 + Math.random() * 1400),
      size: Math.round(6 + Math.random() * 7),
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    if (this.confettiTimer) window.clearTimeout(this.confettiTimer);
    this.confettiTimer = window.setTimeout(() => {
      this.confetti = [];
      this.confettiTimer = null;
    }, 4300);
  }

  openEnvelope(): void {
    if (this.envState !== 'closed') return;
    this.startBackgroundMusic();
    this.envState = 'open'; this.tone(520, .15);
    window.setTimeout(() => { this.envState = 'reading'; this.tone(784, .3); this.burstConfetti(30); }, 1500);
  }
  refuseMission(): void {
    if (this.refuseDodges === 0) {
      this.refuseDodges = 1;
      this.refuseMessage = 'T’es vraiment sûre de vouloir refuser ? 👀';
      this.refuseLabel = 'Oui, je refuse !';
      this.dodgeRefuse();
      return;
    }
    this.refuseDodges++;
    this.refuseMessage = 'De toute façon, t’as pas le choix. 😭 Allez, viens jouer !';
    this.refuseLabel = 'Attrape-moi si tu peux 😈';
    this.dodgeRefuse();
  }
  dodgeRefuse(): void {
    if (this.refuseDodges < 1) return;
    const positions = [
      { x: 105, y: -48 }, { x: -105, y: 42 }, { x: 70, y: 65 },
      { x: -65, y: -58 }, { x: 0, y: 78 }, { x: 120, y: 8 }
    ];
    const next = positions[this.refuseDodges % positions.length];
    this.refuseX = next.x;
    this.refuseY = next.y;
  }
  acceptMission(): void { this.startJourney(); }
  startJourney(): void {
    if (this.journeyTimer) window.clearInterval(this.journeyTimer);
    this.screen = 'journey';
    this.journeyIndex = 0;
    this.journeyProgress = 0;
    this.journeyImageChanging = false;
    const startedAt = Date.now();
    this.tone(660, .2);
    this.journeyTimer = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      this.journeyProgress = Math.min(100, Math.round((elapsed / this.journeyDuration) * 100));
      const nextIndex = Math.min(2, Math.floor(elapsed / 4000));
      if (nextIndex !== this.journeyIndex) {
        this.journeyImageChanging = true;
        this.journeyIndex = nextIndex;
        window.setTimeout(() => this.journeyImageChanging = false, 250);
        this.tone(740, .15);
      }
      if (elapsed >= this.journeyDuration) {
        if (this.journeyTimer) window.clearInterval(this.journeyTimer);
        this.journeyTimer = null;
        this.journeyProgress = 100;
        this.screen = 'map';
        this.welcomeLetterOpen = true;
        this.tone(880, .25);
        this.burstConfetti(40);
      }
    }, 50);
  }
  start(): void { this.screen = 'map'; this.tone(660); }
  openGame(id: GameId): void {
    this.stopBalloonTimers();
    this.stopClawMovement();
    this.clearClawTimers();

    this.game = id;
    this.completionPopupVisible = false;
    this.result = '';
    this.rewardVisible = false;
    this.screen = 'game';
    this.spinning = false;
    if (id === 'wheel') {
      this.wheelRotation = 0;
      this.wheelOutcomeMessage = '';
      this.wheelWon = false;
    }

    if (id === 'cups') this.resetShellRound();
    if (id === 'balloons') this.startBalloonGame();
    if (id === 'claw') this.resetClawMachine();
  }

  back(): void {
    this.stopBalloonTimers();
    this.stopClawMovement();
    this.clearClawTimers();

    if (this.shellShuffleTimer) {
      window.clearInterval(this.shellShuffleTimer);
      this.shellShuffleTimer = null;
    }

    this.screen = 'map';
    this.game = null;
    this.rewardVisible = false;
    this.ticketPopupVisible = false;
  }
  closeWelcomeLetter(): void { this.welcomeLetterOpen = false; }
  finish(id: GameId, message: string): void {
    this.result = message;
    if (this.freePlayMode) {
      this.rewardVisible = false;
      this.ticketPopupVisible = false;
      this.burstConfetti(18);
      this.tone(760, .16);
      return;
    }

    const alreadyCompleted = this.quest.isDone(id);
    this.quest.complete(id);
    if (!alreadyCompleted) {
      this.rewardVisible = true;
      this.showTicketGain();
      this.burstConfetti(44);
      this.tone(880, 0.2);
    }
    if (this.quest.completedCount === 4) {
      window.setTimeout(() => { this.completionPopupVisible = true; this.burstConfetti(80); }, 700);
    }
  }
  resetShellRound(): void {
    if (this.shellShuffleTimer) window.clearInterval(this.shellShuffleTimer);
    this.shellShuffleTimer = null;
    this.cupPositions = [17, 50, 83];
    this.movingCupIds = [];
    this.ballUnderCup = Math.floor(Math.random() * 3);
    this.cupBallVisible = true;
    this.cupsRevealed = false;
    this.shellSelectedCup = null;
    this.shellPhase = 'ready';
    this.shellMessage = 'Observe bien la balle sous un gobelet.';
  }
  startCupShuffle(): void {
    if (this.shellPhase !== 'ready' || this.isGameLocked('cups')) return;
    this.shellPhase = 'shuffle';
    this.cupBallVisible = false;
    this.cupsRevealed = false;
    this.shellMessage = 'Garde les yeux ouverts… ça va vite !';
    let moves = 0;
    this.shellShuffleTimer = window.setInterval(() => {
      const first = Math.floor(Math.random() * 3);
      let second = Math.floor(Math.random() * 3);
      while (second === first) second = Math.floor(Math.random() * 3);
      const current = [...this.cupPositions];
      [current[first], current[second]] = [current[second], current[first]];
      this.movingCupIds = [first, second];
      this.cupPositions = current;
      window.setTimeout(() => {
        this.movingCupIds = this.movingCupIds.filter(id => id !== first && id !== second);
      }, 520);
      moves++;
      this.tone(420 + (moves % 3) * 90, .045);
      if (moves >= 7) {
        if (this.shellShuffleTimer) window.clearInterval(this.shellShuffleTimer);
        this.shellShuffleTimer = null;
        this.shellPhase = 'guess';
        this.movingCupIds = [];
        this.shellMessage = 'C’est arrêté ! Où est la balle ? ✨';
      }
    }, 620);
  }
  chooseCup(index: number): void {
    if (this.shellPhase !== 'guess' || this.isGameLocked('cups')) return;
    this.shellSelectedCup = index;
    this.shellPhase = 'reveal';
    this.cupsRevealed = true;
    this.cupBallVisible = true;
    if (index === this.ballUnderCup) {
      this.shellMessage = 'Trouvé ! Bien joué ! ✨';
      this.finish('cups', 'Bien joué ! Tu as trouvé la balle !');
    } else {
      this.shellMessage = 'Raté ! Essaie encore. 😊';
      this.tone(260, .16);
    }
  }

spinWheel(): void {
  if (this.spinning || this.isGameLocked('wheel')) return;
  this.spinning = true;
  this.wheelOutcomeMessage = '';
  this.wheelWon = false;
  const selectedIndex = Math.floor(Math.random() * this.wheelSegments.length);
  const selectedSegment = this.wheelSegments[selectedIndex];
  const currentAngle = ((this.wheelRotation % 360) + 360) % 360;
  const randomOffset = (Math.random() - 0.5) * 18;
  const targetAngle = (360 - selectedIndex * 45 + randomOffset + 360) % 360;
  const alignment = (targetAngle - currentAngle + 360) % 360;
  this.wheelRotation += 1800 + alignment;
  window.setTimeout(() => {
    this.spinning = false;
    this.wheelOutcomeMessage = selectedSegment.message;
    this.wheelWon = !selectedSegment.losing;
    if (selectedSegment.losing) {
      this.tone(260, .22);
    } else {
      this.finish('wheel', selectedSegment.message);
    }
  }, 5300);
}

  showFinal(): void {
    if (this.quest.completedCount === 4) {
      this.openCastle();
      this.menuOpen = false;
    } else {
      this.showToast('Encore un petit tour ! Termine les 4 attractions pour ouvrir le trésor. ✨');
    }
  }
  showToast(message: string): void {
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.toastMessage = message;
    this.toastTimer = window.setTimeout(() => {
      this.toastMessage = '';
      this.toastTimer = null;
    }, 2000);
  }
  navigateMenu(item: string): void {
    this.menuOpen = false;
    if (item === 'home' || item === 'map' || item === 'attractions') {
      this.screen = 'map';
      if (item === 'attractions') this.showToast('Choisis ton attraction préférée sur la carte ! 🎠');
    } else if (item === 'rewards') {
      if (this.quest.completedCount === 4) this.openCastle();
      else this.showToast('Le trésor est verrouillé… encore quelques jeux ! 🔐');
    } else if (item === 'profile') {
      this.showToast('Ngoma · Invitée VIP du royaume · Sourire niveau légendaire 👑');
    } else if (item === 'settings') {
      this.toggleSound();
      this.showToast(this.soundOn ? 'Musique magique activée ♫' : 'Musique magique désactivée');
    } else if (item === 'about') {
      this.showToast('Un petit royaume créé spécialement pour toi. Avec beaucoup trop de lignes de code. 💜');
    }
  }
  redeemTickets(): void {
    if (this.quest.completedCount !== 4 || this.redeemed) return;
    const exchanged = this.quest.redeemAllTickets();
    this.redeemed = true;
    this.showToast(`${exchanged} tickets échangés contre une surprise exclusive ! 🎁`);
    this.tone(880, .35);
  }
  replay(): void {
    this.stopBalloonTimers();
    this.stopClawMovement();
    this.clearClawTimers();
    this.screen = 'map';
    this.game = null;
    this.completionPopupVisible = false;
  }

  reset(): void {
    this.stopBalloonTimers();
    this.stopClawMovement();
    this.clearClawTimers();
    this.quest.reset();
    this.freePlayMode = false;
    this.endingChoiceVisible = false;
    this.endingCinematic = false;
    this.redeemed = false;
    this.completionPopupVisible = false;
    this.cakeCut = false;
    this.cakeCutting = false;
    this.cakeSliceReady = false;
    this.cakeEating = false;
    this.cakeSliceEaten = false;
    this.finalLetterVisible = false;
    this.screen = 'map';
    this.game = null;
    this.result = '';
    this.rewardVisible = false;
  }
  toggleSound(): void {
    this.soundOn = !this.soundOn;
    if (!this.soundOn) {
      if (this.musicFadeTimer) window.clearInterval(this.musicFadeTimer);
      this.musicFadeTimer = null;
      this.backgroundMusic?.pause();
      this.birthdayMusic?.pause();
      return;
    }
    if (this.cakeMusicStarted) {
      this.backgroundMusic?.pause();
      this.startBirthdayMusic();
    } else {
      this.startBackgroundMusic();
    }
    this.tone();
  }

  private startBackgroundMusic(): void {
    if (!this.soundOn || this.cakeMusicStarted) return;
    if (!this.backgroundMusic) {
      this.backgroundMusic = new Audio('assets/alanajordan-carnival-318834.mp3');
      this.backgroundMusic.loop = true;
      this.backgroundMusic.volume = .28;
    }
    void this.backgroundMusic.play().catch(() => {});
  }

  private switchToBirthdayMusic(): void {
    this.cakeMusicStarted = true;
    if (this.musicFadeTimer) window.clearInterval(this.musicFadeTimer);
    this.musicFadeTimer = null;
    if (!this.soundOn) {
      this.backgroundMusic?.pause();
      return;
    }
    if (!this.backgroundMusic || this.backgroundMusic.paused) {
      this.backgroundMusic?.pause();
      this.startBirthdayMusic();
      return;
    }
    this.musicFadeTimer = window.setInterval(() => {
      if (!this.soundOn || !this.backgroundMusic) {
        if (this.musicFadeTimer) window.clearInterval(this.musicFadeTimer);
        this.musicFadeTimer = null;
        this.backgroundMusic?.pause();
        return;
      }
      this.backgroundMusic.volume = Math.max(0, this.backgroundMusic.volume - .035);
      if (this.backgroundMusic.volume <= 0) {
        if (this.musicFadeTimer) window.clearInterval(this.musicFadeTimer);
        this.musicFadeTimer = null;
        this.backgroundMusic.pause();
        this.startBirthdayMusic();
      }
    }, 50);
  }

  private startBirthdayMusic(): void {
    if (!this.soundOn) return;
    if (!this.birthdayMusic) {
      this.birthdayMusic = new Audio('assets/Happy_Birthday_to_You.ogg');
      this.birthdayMusic.loop = false;
      this.birthdayMusic.volume = .75;
    }
    if (this.birthdayMusic.ended) return;
    void this.birthdayMusic.play().catch(() => {});
  }
  private tone(freq = 600, duration = .08): void {
    if (!this.soundOn) return;
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = freq; osc.type = 'sine';
      gain.gain.setValueAtTime(.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + duration);
      osc.start(); osc.stop(ctx.currentTime + duration);
      osc.onended = () => void ctx.close();
    } catch { /* Audio is optional. */ }
  }
  showTicketGain(): void {
  if (this.ticketPopupTimer) {
    window.clearTimeout(this.ticketPopupTimer);
  }

  let count = 0;

  const showNext = () => {
    this.ticketPopupVisible = false;

    window.setTimeout(() => {
      count++;

      this.ticketPopupVisible = true;
      this.tone(740 + count * 60, 0.08);

      if (count < 3) {
        this.ticketPopupTimer = window.setTimeout(showNext, 650);
      } else {
        this.ticketPopupTimer = window.setTimeout(() => {
          this.ticketPopupVisible = false;
          this.ticketPopupTimer = null;
        }, 950);
      }
    }, 70);
  };

  showNext();
}
// Référence à la zone de jeu
@ViewChild('balloonField')
balloonField?: ElementRef<HTMLDivElement>;

// État du jeu
balloonGameState: 'playing' | 'won' | 'lost' = 'playing';

balloonsPopped = 0;
balloonTimeLeft = 60;

activeBalloons: ArcadeBalloon[] = [];
dartShots: DartShot[] = [];
wallDart: DartShot | null = null;
wallDartFading = false;
private wallDartTimer: ReturnType<typeof setTimeout> | null = null;
private wallDartFadeTimer: ReturnType<typeof setTimeout> | null = null;

private balloonId = 0;
private dartId = 0;

// Chronomètres
private balloonSpawnTimer: ReturnType<typeof setInterval> | null = null;
private balloonExpiryTimer: ReturnType<typeof setInterval> | null = null;
private balloonClockTimer: ReturnType<typeof setInterval> | null = null;

startBalloonGame(): void {
  
  this.stopBalloonTimers();

  this.balloonsPopped = 0;
  this.balloonTimeLeft = 60;
  this.activeBalloons = [];
  this.dartShots = [];
  if (this.wallDartTimer) clearTimeout(this.wallDartTimer);
  if (this.wallDartFadeTimer) clearTimeout(this.wallDartFadeTimer);
  this.wallDart = null;
  this.wallDartFading = false;
  this.wallDart = null;
  if (this.wallDartTimer) {
    window.clearTimeout(this.wallDartTimer);
    this.wallDartTimer = null;
  }
  this.balloonGameState = 'playing';

  // Premier ballon immédiat
  this.spawnBalloon();

  // Apparition régulière de nouveaux ballons
  this.balloonSpawnTimer = window.setInterval(() => {
    this.spawnBalloon();
  }, 850);

  // Disparition après deux secondes
  this.balloonExpiryTimer = window.setInterval(() => {
    const now = Date.now();

    this.activeBalloons = this.activeBalloons.filter(
      balloon => balloon.hit || balloon.expiresAt > now
    );
  }, 100);

  // Compte à rebours de 60 secondes
  this.balloonClockTimer = window.setInterval(() => {
    if (this.balloonGameState !== 'playing') return;

    this.balloonTimeLeft--;

    if (this.balloonTimeLeft <= 0) {
      this.balloonTimeLeft = 0;
      this.stopBalloonTimers();
      this.balloonGameState = 'lost';
      this.activeBalloons = [];
    }
  }, 1000);
}


spawnBalloon(): void {
  if (this.balloonGameState !== 'playing') return;
  if (this.activeBalloons.length >= 4) return;

  const colors = ['#ff6b9c', '#8b75ef', '#54c9dc', '#ffbd59', '#77c98b', '#ff8068'];

  const riseDuration = 6500 + Math.random() * 4500;
  const balloon: ArcadeBalloon = {
    id: ++this.balloonId,
    x: 10 + Math.random() * 80,
    y: 86 + Math.random() * 9,
    color: colors[Math.floor(Math.random() * colors.length)],
    expiresAt: Date.now() + riseDuration,
    hit: false,
    popping: false,
    riseDuration,
    riseDistance: 350 + Math.random() * 100,
    swayDuration: 900 + Math.random() * 1100
  };

  this.activeBalloons = [...this.activeBalloons, balloon];
}


trackBalloon(index: number, balloon: ArcadeBalloon): number {
  return balloon.id;
}


throwDartAtBalloon(balloon: ArcadeBalloon): void {
  if (this.balloonGameState !== 'playing' || balloon.hit) return;
  const field = this.balloonField?.nativeElement;
  if (!field) return;
  const fieldRect = field.getBoundingClientRect();
  const balloonElement = field.querySelector(`[data-balloon-id="${balloon.id}"]`) as HTMLElement | null;
  if (!balloonElement) return;
  const balloonRect = balloonElement.getBoundingClientRect();
  balloon.hit = true;
  const targetX = balloonRect.left + balloonRect.width / 2 - fieldRect.left;
  const targetY = balloonRect.top + balloonRect.height / 2 - fieldRect.top;
  const originX = fieldRect.width / 2;
  const originY = fieldRect.height - 12;
  const dx = targetX - originX;
  const dy = targetY - originY;
  const angle = Math.atan2(dy, dx) * 180 / Math.PI;
  const dart: DartShot = {
    id: ++this.dartId,
    x: originX / fieldRect.width * 100,
    y: originY / fieldRect.height * 100,
    fromX: dx,
    fromY: dy,
    midX: dx * 0.5,
    midY: dy * 0.5,
    angle
  };
  this.dartShots = [...this.dartShots, dart];
  window.setTimeout(() => {
    this.dartShots = this.dartShots.filter(d => d.id !== dart.id);
    balloon.popping = true;
    this.tone(700, 0.07);
    this.wallDart = {
      ...dart,
      x: targetX / fieldRect.width * 100,
      y: targetY / fieldRect.height * 100
    };
    this.wallDartFading = false;
    if (this.wallDartTimer) clearTimeout(this.wallDartTimer);
    if (this.wallDartFadeTimer) clearTimeout(this.wallDartFadeTimer);
    this.wallDartTimer = window.setTimeout(() => {
      this.wallDartFading = true;
      this.wallDartFadeTimer = window.setTimeout(() => {
        this.wallDart = null;
        this.wallDartFading = false;
      }, 450);
    }, 1400);
    window.setTimeout(() => {
      this.activeBalloons = this.activeBalloons.filter(b => b.id !== balloon.id);
      if (this.balloonGameState !== 'playing') return;
      this.balloonsPopped++;
      if (this.balloonsPopped >= 7) {
        this.stopBalloonTimers();
        this.balloonGameState = 'won';
        this.finish('balloons', 'Bravo ! Les 7 ballons sont éclatés ! 🎈');
      }
    }, 230);
  }, 350);
}

stopBalloonTimers(): void {
  if (this.balloonSpawnTimer) {
    window.clearInterval(this.balloonSpawnTimer);
    this.balloonSpawnTimer = null;
  }

  if (this.balloonExpiryTimer) {
    window.clearInterval(this.balloonExpiryTimer);
    this.balloonExpiryTimer = null;
  }

  if (this.balloonClockTimer) {
    window.clearInterval(this.balloonClockTimer);
    this.balloonClockTimer = null;
  }
}

retryBalloonGame(): void {
  this.startBalloonGame();
}

// ==========================================
  // MACHINE À CADEAUX — commandes et mécanique
  // ==========================================

  @ViewChild('clawCabinet') clawCabinet?: ElementRef<HTMLDivElement>;

  clawPhase: ClawPhase = 'aiming';
  clawX = 50;
  clawY = 22;
  clawDrop = 0;
  clawClosed = false;
  clawHoldingPrize: string | null = null;
  clawSelectedPrize: number | null = null;
  clawWonPrize: string | null = null;
  clawAttempt = 0;
  clawMessage = 'Déplace la pince et choisis un cadeau.';
  clawTimers: ReturnType<typeof setTimeout>[] = [];
  clawPrizes: ClawPrize[] = [];

  private clawHeldDirections = new Set<ClawDirection>();
  private clawMoveTimer: ReturnType<typeof setInterval> | null = null;

  // La profondeur contrôlée par ↑ ↓ correspond à la rangée de cadeaux visée.
  get clawTargetDepth(): number {
    const progress = (this.clawY - 12) / 20;
    return 65 + Math.max(0, Math.min(1, progress)) * 21;
  }

  get clawDepthScale(): number {
    const progress = (this.clawY - 12) / 20;
    return 0.86 + Math.max(0, Math.min(1, progress)) * 0.22;
  }

  resetClawMachine(): void {
    this.stopClawMovement();
    this.clearClawTimers();

    this.clawX = 50;
    this.clawY = 22;
    this.clawDrop = 0;
    this.clawClosed = false;
    this.clawHoldingPrize = null;
    this.clawSelectedPrize = null;
    this.clawWonPrize = null;
    this.clawAttempt = 0;

    this.clawPrizes = [
      { id: 1, emoji: '🧸', name: 'Ourson', message: 'Un petit ourson tout doux pour te rappeler que tu mérites beaucoup de douceur. 💗', x: 16, y: 67, collected: false },
      { id: 2, emoji: '🐱', name: 'Chaton', message: 'Un chaton rien que pour toi ! Attention, il risque de réclamer toute ton attention. 🐾', x: 36, y: 78, collected: false },
      { id: 3, emoji: '🐰', name: 'Lapin', message: 'Un petit lapin porte-bonheur pour t’accompagner dans toutes tes aventures. 🐰', x: 55, y: 67, collected: false },
      { id: 4, emoji: '🦊', name: 'Renard', message: 'Un renard malin pour une fille qui a visiblement plus d’un tour dans son sac. 🦊', x: 76, y: 78, collected: false },
      { id: 5, emoji: '🍓', name: 'Fraise', message: 'Une petite fraise sucrée pour ajouter encore un peu de douceur à ta journée. 🍓', x: 25, y: 84, collected: false },
      { id: 6, emoji: '🎁', name: 'Cadeau', message: 'Un cadeau mystère ! Parce qu’une surprise reste toujours une bonne idée. 🎁', x: 48, y: 84, collected: false },
      { id: 7, emoji: '🐻', name: 'Petit ours', message: 'Ce petit ours a une mission très importante : te donner le sourire. 🧸', x: 70, y: 86, collected: false },
      { id: 8, emoji: '⭐', name: 'Étoile', message: 'Une étoile rien que pour toi. Continue de briller à ta manière. ✨', x: 87, y: 66, collected: false }
    ];

    if (this.isGameLocked('claw')) {
      this.clawPhase = 'won';
      this.clawWonPrize = '🎁';
      this.clawMessage = 'Tu as déjà gagné ton cadeau ! 🎁';
    } else {
      this.clawPhase = 'aiming';
      this.clawMessage = 'Déplace la pince au-dessus d’un cadeau.';
    }
  }

  moveClaw(direction: ClawDirection, distance = 2): void {
    if (this.clawPhase !== 'aiming' || this.isGameLocked('claw')) return;

    if (direction === 'left') this.clawX = Math.max(8, this.clawX - distance);
    if (direction === 'right') this.clawX = Math.min(92, this.clawX + distance);
  }

  startClawMovement(direction: ClawDirection): void {
    if (this.clawPhase !== 'aiming' || this.isGameLocked('claw')) return;
    if (this.clawHeldDirections.has(direction)) return;

    this.clawHeldDirections.add(direction);
    this.moveClaw(direction, 3);
    

    if (!this.clawMoveTimer) {
      this.clawMoveTimer = window.setInterval(() => {
        if (this.clawPhase !== 'aiming') {
          this.stopClawMovement();
          return;
        }
        this.clawHeldDirections.forEach(dir => this.moveClaw(dir, 0.55));
      }, 30);
    }
  }

  stopClawMovement(direction?: ClawDirection): void {
    if (direction) this.clawHeldDirections.delete(direction);
    else this.clawHeldDirections.clear();

    if (this.clawHeldDirections.size === 0 && this.clawMoveTimer) {
      window.clearInterval(this.clawMoveTimer);
      this.clawMoveTimer = null;
    }
  }

  @HostListener('window:keydown', ['$event'])
  handleClawKeyboard(event: KeyboardEvent): void {
    if (this.screen !== 'game' || this.game !== 'claw') return;

    const keys: Record<string, ClawDirection> = {
      ArrowLeft: 'left',
      ArrowRight: 'right',
    };

    const direction = keys[event.key];
    if (direction) {
      event.preventDefault();
      this.startClawMovement(direction);
      return;
    }

    if (event.code === 'Space') {
      event.preventDefault();
      if (!event.repeat) this.grabClawPrize();
    }
  }

  @HostListener('window:keyup', ['$event'])
  handleClawKeyUp(event: KeyboardEvent): void {
    const keys: Record<string, ClawDirection> = {
      ArrowLeft: 'left',
      ArrowRight: 'right',
    };
    const direction = keys[event.key];
    if (direction) this.stopClawMovement(direction);
  }

  @HostListener('window:pointerup')
  handleClawPointerUp(): void {
    this.stopClawMovement();
  }

  @HostListener('window:blur')
  handleClawWindowBlur(): void {
    this.stopClawMovement();
  }

  private clawLater(callback: () => void, delay: number): void {
    const timer = window.setTimeout(() => {
      this.clawTimers = this.clawTimers.filter(item => item !== timer);
      callback();
    }, delay);
    this.clawTimers.push(timer);
  }

  clearClawTimers(): void {
    this.clawTimers.forEach(timer => window.clearTimeout(timer));
    this.clawTimers = [];
  }

  private getClawCabinetHeight(): number {
    return this.clawCabinet?.nativeElement.getBoundingClientRect().height || 440;
  }

  private getCableLengthForPrize(prizeY: number): number {
    const cabinetHeight = this.getClawCabinetHeight();
    const rigTop = cabinetHeight * (this.clawY / 100);
    const prizeCenter = cabinetHeight * (prizeY / 100);
    // Décalage entre le haut du chariot et l’extrémité des trois griffes.
    const clawReach = 68;
    return Math.max(35, Math.min(cabinetHeight * 0.66, prizeCenter - rigTop - clawReach));
  }

  grabClawPrize(): void {
    if (this.clawPhase !== 'aiming' || this.isGameLocked('claw')) return;

    this.stopClawMovement();

    const available = this.clawPrizes.filter(prize => !prize.collected);
    if (available.length === 0) return;

    const nearest = available
      .map(prize => ({
        prize,
        distance: Math.hypot(
          (prize.x - this.clawX) * 0.85,
          prize.y - this.clawTargetDepth
        )
      }))
      .sort((a, b) => a.distance - b.distance)[0];

    if (!nearest || nearest.distance > 12) {
      this.clawMessage = 'Aligne la pince juste au-dessus d’un cadeau.';
      return;
    }

    this.clawSelectedPrize = nearest.prize.id;
    this.clawAttempt++;
    this.clawPhase = 'descending';
    this.clawMessage = 'La pince descend…';
    this.clawDrop = this.getCableLengthForPrize(nearest.prize.y);

    this.clawLater(() => {
      this.clawPhase = 'closing';
      this.clawClosed = true;
      this.clawHoldingPrize = nearest.prize.emoji;
      this.clawMessage = 'Les griffes se referment…';
      this.tone(520, 0.1);

      // Plus la pince est centrée, plus les chances augmentent.
      const alignment = Math.min(1, nearest.distance / 12);
      const successChance = 0.85 - alignment * 0.55;
      const success = Math.random() < successChance;
      this.clawLater(() => {
        if (success) this.clawWinSequence(nearest.prize);
        else this.clawLoseSequence();
      }, 650);
    }, 850);
  }

  private clawWinSequence(prize: ClawPrize): void {
    this.clawPhase = 'lifting';
    this.clawMessage = 'Ça remonte…';
    this.clawDrop = 0;

    this.clawLater(() => {
      this.clawPhase = 'transporting';
      this.clawMessage = 'Le cadeau arrive à la sortie !';
      this.clawX = 88;
      this.clawY = 12;

      this.clawLater(() => {
        this.clawPhase = 'releasing';
        this.clawMessage = 'Et voilà le cadeau !';
        this.clawClosed = false;
        this.clawHoldingPrize = null;
        this.clawWonPrize = prize.emoji;
        this.clawPrizes = this.clawPrizes.map(item =>
          item.id === prize.id ? { ...item, collected: true } : item
        );

        this.clawLater(() => {
          this.clawPhase = 'won';
          this.clawMessage = `${prize.name} est à toi ! ✨`;
          this.finish('claw', prize.message);
        }, 350);
      }, 1100);
    }, 850);
  }

  private clawLoseSequence(): void {
    this.clawPhase = 'lifting';
    this.clawMessage = 'La pince remonte…';
    this.clawDrop = Math.max(20, this.clawDrop - 65);

    this.clawLater(() => {
      this.clawPhase = 'dropping';
      this.clawMessage = 'Oh non, le cadeau glisse !';

      this.clawLater(() => {
        this.clawHoldingPrize = null;
        this.clawClosed = false;
        this.clawDrop = 0;
        this.clawPhase = 'lost';
        this.clawMessage = 'Raté ! Réessaie.';
      }, 600);
    }, 650);
  }

  retryClawMachine(): void {
    if (this.isGameLocked('claw')) return;
    this.resetClawMachine();
  }

  ngOnDestroy(): void {
    if (this.castleLoadingTimer) window.clearInterval(this.castleLoadingTimer);
    if (this.castleOpeningTimer) window.clearTimeout(this.castleOpeningTimer);
        if (this.castleWelcomeTimer) window.clearTimeout(this.castleWelcomeTimer);
    if (this.confettiTimer) window.clearTimeout(this.confettiTimer);
    this.stopBalloonTimers();
    this.stopClawMovement();
    this.clearClawTimers();
    if (this.shellShuffleTimer) window.clearInterval(this.shellShuffleTimer);
    if (this.journeyTimer) window.clearInterval(this.journeyTimer);
    if (this.ticketPopupTimer) window.clearTimeout(this.ticketPopupTimer);
    if (this.ticketExchangeTimer) {
      window.clearTimeout(this.ticketExchangeTimer);
    }
    if (this.endingTimer) window.clearInterval(this.endingTimer);
    if (this.musicFadeTimer) window.clearInterval(this.musicFadeTimer);
    this.backgroundMusic?.pause();
    this.birthdayMusic?.pause();
  }

}