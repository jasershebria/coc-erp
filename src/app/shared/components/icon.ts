import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import * as l from '@lucide/angular';

const ICONS = {
  home: l.LucideHouse, calculator: l.LucideCalculator, card: l.LucideCreditCard, coins: l.LucideCoins, mail: l.LucideMail,
  bank: l.LucideLandmark, box: l.LucidePackage, building: l.LucideBuilding2, settings: l.LucideSettings, journal: l.LucideNotebookText,
  plusCircle: l.LucideCirclePlus, plusSquare: l.LucideSquarePlus, plus: l.LucidePlus, list: l.LucideList, clock: l.LucideHistory,
  alert: l.LucideTriangleAlert, clipboard: l.LucideClipboardList, tree: l.LucideNetwork, chart: l.LucideChartLine, gauge: l.LucideGauge,
  table: l.LucideTable2, trend: l.LucideTrendingUp, down: l.LucideTrendingDown, bars: l.LucideChartColumn, pie: l.LucideChartPie,
  file: l.LucideFileText, cash: l.LucideBanknote, calendar: l.LucideCalendarDays, lock: l.LucideLock, unlock: l.LucideLockOpen,
  receipt: l.LucideReceipt, upload: l.LucideUpload, cloud: l.LucideCloudUpload, check: l.LucideCheck, checkCircle: l.LucideCircleCheck,
  wallet: l.LucideWallet, swap: l.LucideArrowLeftRight, percent: l.LucidePercent, users: l.LucideUsers, user: l.LucideUser,
  layers: l.LucideLayers, listCheck: l.LucideListChecks, database: l.LucideDatabase, refresh: l.LucideRefreshCw, link: l.LucideLink,
  inbox: l.LucideInbox, send: l.LucideSend, edit: l.LucidePencil, chat: l.LucideMessagesSquare, tags: l.LucideTags, boxes: l.LucideBoxes,
  book: l.LucideBookOpen, trash: l.LucideTrash2, shield: l.LucideShield, archive: l.LucideArchive, sliders: l.LucideSlidersHorizontal,
  pen: l.LucidePenLine, x: l.LucideX, search: l.LucideSearch, filter: l.LucideFunnel, download: l.LucideDownload, print: l.LucidePrinter,
  eye: l.LucideEye, more: l.LucideEllipsis, chevronDown: l.LucideChevronDown, chevronStart: l.LucideChevronLeft, chevronEnd: l.LucideChevronRight,
  moon: l.LucideMoon, sun: l.LucideSun, bell: l.LucideBell, menu: l.LucideMenu, panel: l.LucidePanelLeft, logout: l.LucideLogOut,
  reverse: l.LucideUndo2, star: l.LucideStar, folder: l.LucideFolderTree, paperclip: l.LucidePaperclip, ban: l.LucideBan,
} as const;

export type IconName = keyof typeof ICONS;

@Component({
  selector: 'app-icon',
  imports: [l.LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg [lucideIcon]="data()" [size]="size()" aria-hidden="true"></svg>`,
  styles: `:host { display: inline-flex; flex: none; }`,
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input(16);
  protected readonly data = computed(() => ICONS[this.name()].icon);
}
