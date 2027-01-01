import { FailurePanel, Ring, SkeletonRows, SkeletonTiles, StatePanel } from 'northernlights-ui/state-panel';
import words from '../en.json';
import { Cell, Section } from '../Section.tsx';

export function StatePanels() {
	const what = words.statePanel.what;
	return (
		<Section title={words.sections.statePanel}>
			<div className="gallery-row">
				<Cell name={words.statePanel.neutral}>
					<div className="gallery-wide">
						<StatePanel title={words.statePanel.neutralTitle}>{words.statePanel.neutralText}</StatePanel>
					</div>
				</Cell>
				<Cell name={words.statePanel.progress}>
					<div className="gallery-wide">
						<StatePanel tone="progress" title={words.statePanel.progressTitle}>{words.statePanel.progressText}</StatePanel>
					</div>
				</Cell>
				<Cell name={words.statePanel.success}>
					<div className="gallery-wide">
						<StatePanel tone="success" icon="check" title={words.statePanel.successTitle} meta={words.statePanel.successMeta}>
							{words.statePanel.successText}
						</StatePanel>
					</div>
				</Cell>
				<Cell name={words.statePanel.warning}>
					<div className="gallery-wide">
						<StatePanel tone="warning" icon="warning" title={words.statePanel.warningTitle}>
							{words.statePanel.warningText}
						</StatePanel>
					</div>
				</Cell>
				<Cell name={words.statePanel.error}>
					<div className="gallery-wide">
						<StatePanel
							tone="error"
							icon="warning"
							title={words.statePanel.errorTitle}
							primary={{ label: words.statePanel.tryAgain, onClick: () => undefined }}
							secondary={{ label: words.statePanel.back, to: '/activities' }}
						>
							{words.statePanel.errorText}
						</StatePanel>
					</div>
				</Cell>
				<Cell name={words.statePanel.compact}>
					<div className="gallery-wide">
						<StatePanel compact title={words.statePanel.compactTitle} />
					</div>
				</Cell>
				<Cell name={words.statePanel.long}>
					<div className="gallery-wide">
						<StatePanel tone="warning" icon="warning" title={words.statePanel.longTitle}>
							{words.statePanel.longText}
						</StatePanel>
					</div>
				</Cell>
				<Cell name={words.statePanel.refused}>
					<div className="gallery-wide">
						<FailurePanel
							failure={{ kind: 'refused', status: 403 }}
							what={what}
							onRetry={() => undefined}
							secondary={{ label: words.statePanel.back, to: '/activities' }}
						/>
					</div>
				</Cell>
				<Cell name={words.statePanel.unreachable}>
					<div className="gallery-wide">
						<FailurePanel failure={{ kind: 'unreachable', status: undefined }} what={what} onRetry={() => undefined} />
					</div>
				</Cell>
				<Cell name={words.statePanel.failed}>
					<div className="gallery-wide">
						<FailurePanel failure={{ kind: 'failed', status: 500 }} what={what} onRetry={() => undefined} />
					</div>
				</Cell>
				<Cell name={words.statePanel.skeletonRows}>
					<div className="gallery-wide"><SkeletonRows /></div>
				</Cell>
				<Cell name={words.statePanel.skeletonTiles}>
					<div className="gallery-wide"><SkeletonTiles /></div>
				</Cell>
				<Cell name={words.statePanel.ringAround}>
					<div className="gallery-wide"><Ring around /></div>
				</Cell>
			</div>
		</Section>
	);
}
