import {Chart, TooltipItem} from 'chart.js/auto';
import {
    Component,
    ElementRef,
    Input,
    OnDestroy,
    OnInit,
    ViewChild,
    inject,
    ChangeDetectionStrategy
} from '@angular/core';
import {FenceService} from '../../fence/service/fence.service';
import {FenceType} from '../../fence/model/fence-type.enum';
import {PollOption} from '../model/poll-option';
import {PollService} from '../service/poll.service';
import {Poll} from '../model/poll';
import {Subscription} from 'rxjs';
import {ThemeService} from '../../ui/theme/service/theme.service';
import {StUtils} from '../../utils/st-utils';
import {NgClass} from '@angular/common';
import {MatRadioGroup, MatRadioButton} from '@angular/material/radio';
import {ReactiveFormsModule, FormsModule} from '@angular/forms';
import {MatIcon} from '@angular/material/icon';
import {MatButton} from '@angular/material/button';

@Component(
    {
        selector: 'st-chart',
        templateUrl: './chart.component.html',
        styleUrls: ['./chart.component.scss'],
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [NgClass, MatRadioGroup, ReactiveFormsModule, FormsModule, MatRadioButton, MatButton, MatIcon]
    }
)
export class ChartComponent implements OnInit, OnDestroy {
    private readonly _pollService = inject(PollService);
    private readonly _fenceService = inject(FenceService);
    private readonly _themeService = inject(ThemeService);

    private static readonly DEFAULT_FONT = {
        family: 'Quicksand',
        size: 12
    };
    private static readonly TOOLTIPS_BACKGROUND_COLOR = 'rgba(97, 97, 97, 0.9)';
    private static readonly ANIMATION_DURATION = 1400;
    private static readonly DISPLAY_LEGEND = false;
    private static readonly CHART_TYPE = 'doughnut';
    private static readonly COLOR_SCHEME = [
        'rgb(120,144,156)',
        'rgba(167, 192, 205, 1)',
        'rgba(192, 217, 230, 1)',
        'rgba(220, 224, 220, 1)',
        'rgba(233, 233, 228, 1)',
        'rgba(242, 243, 240, 1)'
    ];
    private static readonly COLOR_SCHEME_HOVER = [
        'rgba(120, 144, 156, .7)',
        'rgba(167, 192, 205, .7)',
        'rgba(192, 217, 230, .7)',
        'rgba(220, 224, 220, .7)',
        'rgba(233, 233, 228, .7)',
        'rgba(242, 243, 240, .7)'
    ];

    private _poll!: Poll;
    private _pollOptions!: PollOption[];
    private _selectedIndex = -1;
    private _totalVotes = 0;
    private _isVotingAllowed = false;
    private _themeSubscription!: Subscription;

    @ViewChild('chartCanvas', {static: true})
    private readonly _chartCanvas!: ElementRef;
    private _chart!: Chart;

    get poll(): Poll {
        return this._poll;
    }

    @Input()
    set poll(value: Poll) {
        this._poll = value;
    }

    get pollOptions(): PollOption[] {
        return this._pollOptions;
    }

    get selectedIndex(): number {
        return this._selectedIndex;
    }

    set selectedIndex(value: number) {
        this._selectedIndex = value;
    }

    get totalVotes(): number {
        return this._totalVotes;
    }

    get isVotingAllowed(): boolean {
        return this._isVotingAllowed;
    }

    get isAuthenticated(): boolean {
        return this._fenceService.isAuthenticated();
    }

    ngOnInit(): void {
        this._pollOptions = this._poll.options.sort((opt1, opt2) => opt1.id - opt2.id);

        if (this._fenceService.isAuthenticated()) {
            this._fenceService.isAuthorized(FenceType.POLL, this._poll.id, 'vote')
                .subscribe(
                    {
                        next: (response) => {
                            this._isVotingAllowed = response.ok();
                        },
                        error: () => {
                            this._isVotingAllowed = false;
                        }
                    }
                );
        }

        this._initChart();
        this._setChartData();
        this._themeSubscription = this._themeService.isDarkObservable.subscribe(() => this._chart.update('none'));
    }

    ngOnDestroy(): void {
        this._themeSubscription.unsubscribe();
    }

    public vote(): void {
        this._isVotingAllowed = false;

        this._pollService.vote(this.poll.id, this.pollOptions[this.selectedIndex].id)
            .subscribe(
                {
                    next: () => {
                        this.pollOptions[this.selectedIndex].votes += 1;
                        this._totalVotes += 1;
                        this._setChartData(true);
                    },
                    error: (error) => {
                        // TODO feedback
                        this._isVotingAllowed = true;
                        console.error(error);
                    }
                }
            );
    }

    public legendColor(index: number): string {
        return ChartComponent.COLOR_SCHEME[index % ChartComponent.COLOR_SCHEME.length];
    }

    private _borderColor(): string {
        return getComputedStyle(document.body).backgroundColor;
    }

    private _initChart(): void {
        this._chart = new Chart(
            this._chartCanvas.nativeElement,
            {
                type: ChartComponent.CHART_TYPE,
                data: {
                    labels: [],
                    datasets: [
                        {
                            data: [],
                            backgroundColor: ChartComponent.COLOR_SCHEME,
                            hoverBackgroundColor: ChartComponent.COLOR_SCHEME_HOVER,
                            borderColor: this._borderColor,
                            hoverBorderColor: this._borderColor
                        }
                    ]
                },
                options: {
                    animation: {
                        animateRotate: true,
                        animateScale: false,
                        duration: ChartComponent.ANIMATION_DURATION,
                        easing: 'easeOutQuart'
                    },
                    plugins: {
                        legend: {
                            display: ChartComponent.DISPLAY_LEGEND
                        },
                        tooltip: {
                            enabled: true,
                            displayColors: false,
                            backgroundColor: ChartComponent.TOOLTIPS_BACKGROUND_COLOR,
                            titleFont: ChartComponent.DEFAULT_FONT,
                            bodyFont: ChartComponent.DEFAULT_FONT,
                            callbacks: {
                                title: this._setTooltipTitle.bind(this),
                                label: this._setTooltipLabel.bind(this)
                            }
                        }
                    }
                }
            }
        );
    }

    private _setChartData(update = false): void {
        if (update) {
            this._chart.data.datasets[0].data[this.selectedIndex] = this._pollOptions[this.selectedIndex].votes;
        } else {
            this._pollOptions.forEach(
                (option) => {
                    this._chart.data.labels!.push(option.text);
                    this._chart.data.datasets[0].data.push(option.votes);
                    this._totalVotes += option.votes;
                }
            );
        }
        this._chart.update();
    }

    private _setTooltipTitle(data: TooltipItem<'doughnut'>[]): string {
        const label = this._chart.data.labels![data[0].dataIndex] as string;

        return StUtils.ellipsis(label, 16);
    }

    private _setTooltipLabel(data: TooltipItem<'doughnut'>): string {
        const votes = this._chart.data.datasets[0].data[data.dataIndex] as number;
        const percentage = Math.round(votes / this._totalVotes * 100);

        return `${percentage}% (${votes})`;
    }
}
