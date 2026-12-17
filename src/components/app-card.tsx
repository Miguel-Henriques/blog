import { ExternalLink, X } from 'lucide-react'
import { useState } from 'react'
import { FileIcon } from '@/components/code-line'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { AppEntry, AppMedia } from '@/content/apps'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { cn } from '@/lib/utils'

interface AppCardProps {
	app: AppEntry
	/** Inside another surface (the projects panel): no border or file tab. */
	embedded?: boolean
}

function Media({ media }: { media: AppMedia }) {
	const isReducedMotion = useReducedMotion()

	if (media.type === 'video' && media.videoSources) {
		return (
			<video
				aria-label={media.alt}
				autoPlay={!isReducedMotion}
				className="aspect-video h-auto w-full object-cover"
				height={media.height}
				loop
				muted
				playsInline
				poster={media.poster}
				preload="metadata"
				width={media.width}
			>
				{media.videoSources.webm ? (
					<source src={media.videoSources.webm} type="video/webm" />
				) : null}
				<source src={media.videoSources.mp4} type="video/mp4" />
			</video>
		)
	}

	if (media.type === 'image' && media.imageSources) {
		return (
			<img
				alt={media.alt}
				className="aspect-video h-auto w-full object-cover"
				decoding="async"
				height={media.height}
				loading="lazy"
				src={media.imageSources.avif}
				width={media.width}
			/>
		)
	}

	return null
}

function RemotePreview({ url, name }: { url: string; name: string }) {
	const [failed, setFailed] = useState(false)
	if (failed) return null
	return (
		<div className="overflow-hidden border-b bg-muted">
			<img
				alt={`${name} preview`}
				className="aspect-video h-auto w-full object-contain"
				decoding="async"
				height={900}
				loading="lazy"
				onError={() => setFailed(true)}
				referrerPolicy="no-referrer"
				src={url}
				width={1600}
			/>
		</div>
	)
}

/** An app's mark on a dark tile, so white marks read in both themes. */
export function AppLogo({
	url,
	className,
}: {
	url: string
	className?: string
}) {
	const [failed, setFailed] = useState(false)
	if (failed) return null
	return (
		<img
			alt=""
			className={cn(
				'size-8 shrink-0 rounded-md bg-zinc-950 p-1 sm:size-9',
				className,
			)}
			decoding="async"
			height={36}
			loading="lazy"
			onError={() => setFailed(true)}
			referrerPolicy="no-referrer"
			src={url}
			width={36}
		/>
	)
}

export const statusLabels = {
	'in-development': 'In development',
	'generally-available': 'Generally available',
}

const statusStyles = {
	'in-development': 'border-warning/40 text-warning',
	'generally-available': 'border-success/40 text-success',
}

export const toFileName = (name: string) =>
	`${name
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '')}.md`

export function AppCard({ app, embedded = false }: AppCardProps) {
	const labels = [
		...new Set([...app.labels, ...(app.openSource ? ['Open source'] : [])]),
	]
	return (
		<article
			className={cn(
				'group flex h-full flex-col overflow-hidden bg-background',
				!embedded && 'rounded-lg border',
			)}
		>
			{embedded ? null : (
				<div
					aria-hidden="true"
					className="flex h-9 border-b bg-card font-ui text-xs"
				>
					<span className="-mb-px flex items-center gap-2 border-t border-r border-t-primary bg-background pr-2 pl-3 text-foreground">
						<FileIcon />
						{toFileName(app.name)}
						<X className="size-3.5 text-muted-foreground" />
					</span>
				</div>
			)}
			{app.media ? (
				<div className="overflow-hidden border-b bg-muted">
					<Media media={app.media} />
				</div>
			) : app.previewUrl ? (
				<RemotePreview
					key={app.previewUrl}
					url={app.previewUrl}
					name={app.name}
				/>
			) : null}
			<div className="flex flex-1 flex-col p-4 sm:p-6">
				<div className="flex items-start justify-between gap-4">
					<div className="flex min-w-0 items-center gap-3">
						{app.logoUrl ? <AppLogo url={app.logoUrl} /> : null}
						<h3 className="font-serif text-xl sm:text-2xl">{app.name}</h3>
					</div>
					<Badge
						className={cn('rounded-[4px]', statusStyles[app.status])}
						variant="outline"
					>
						{statusLabels[app.status]}
					</Badge>
				</div>
				<p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
					{app.description}
				</p>
				<div className="mt-auto flex items-center justify-between gap-2 pt-5 sm:block">
					<ul
						className="flex min-w-0 flex-wrap gap-1 sm:gap-2"
						aria-label="Labels"
					>
						{labels.map((label) => (
							<li
								className="rounded-md border px-2 py-1 text-xs whitespace-nowrap sm:px-3"
								key={label}
							>
								{label}
							</li>
						))}
					</ul>
					{app.liveUrl || app.githubUrl ? (
						<div className="flex shrink-0 flex-wrap items-center justify-end gap-2 sm:mt-6 sm:justify-start">
							{app.liveUrl ? (
								<Button
									asChild
									size="sm"
									className="box-border h-8 border border-transparent py-0"
								>
									<a href={app.liveUrl} rel="noreferrer" target="_blank">
										<ExternalLink aria-hidden="true" />
										Open
									</a>
								</Button>
							) : null}
							{app.githubUrl ? (
								<Button
									asChild
									size="sm"
									variant="outline"
									className="box-border h-8 py-0"
								>
									<a href={app.githubUrl} rel="noreferrer" target="_blank">
										<svg
											aria-hidden="true"
											viewBox="0 0 24 24"
											fill="currentColor"
										>
											<path d="M12 .75a11.25 11.25 0 0 0-3.558 21.922c.563.104.768-.244.768-.542 0-.267-.01-.975-.015-1.913-3.13.68-3.791-1.51-3.791-1.51-.512-1.3-1.25-1.646-1.25-1.646-1.022-.699.078-.685.078-.685 1.13.08 1.725 1.16 1.725 1.16 1.005 1.722 2.637 1.225 3.279.937.102-.728.393-1.225.715-1.507-2.498-.284-5.124-1.25-5.124-5.566 0-1.23.44-2.234 1.16-3.022-.116-.284-.503-1.429.11-2.978 0 0 .945-.303 3.094 1.155A10.79 10.79 0 0 1 12 6.176c.956.005 1.918.13 2.817.379 2.148-1.458 3.092-1.155 3.092-1.155.614 1.549.227 2.694.112 2.978.722.788 1.158 1.792 1.158 3.022 0 4.327-2.63 5.279-5.136 5.558.404.349.766 1.038.766 2.092 0 1.51-.014 2.728-.014 3.099 0 .3.203.65.774.54A11.252 11.252 0 0 0 12 .75Z" />
										</svg>
										View
									</a>
								</Button>
							) : null}
						</div>
					) : null}
				</div>
			</div>
		</article>
	)
}
