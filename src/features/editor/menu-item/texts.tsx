import { Button, buttonVariants } from "@/components/ui/button";
import { ADD_TEXT } from "@designcombo/state";
import { dispatch } from "@designcombo/events";
import Draggable from "@/components/shared/draggable";
import { TEXT_ADD_PAYLOAD } from "../constants/payload";
import useStore from "../store/use-store";
import { cn } from "@/lib/utils";
import { nanoid } from "nanoid";
import { useState, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, Sparkles, RefreshCw, X, Copy, Check, Zap } from "lucide-react";
import { useAITextGeneration } from "../hooks/use-ai-text-generation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Demo data for testing when API is not available
const DEMO_TEXTS = [
	{
		text: "🔥 Transform your life with these 3 simple steps! 💪 Ready to crush your goals?",
		industry: "fitness",
		tone: "motivational",
		hashtags: ["#fitness", "#motivation", "#goals"],
		emojis: ["🔥", "💪", "🎯"]
	},
	{
		text: "Stop scrolling! Here's why you need to see this... 👀 This will change everything!",
		industry: "general",
		tone: "engaging",
		hashtags: ["#viral", "#trending", "#fyp"],
		emojis: ["👀", "✨", "💯"]
	},
	{
		text: "3 secrets nobody tells you about success 💰 The truth will shock you!",
		industry: "business",
		tone: "professional",
		hashtags: ["#business", "#success", "#entrepreneur"],
		emojis: ["💰", "📈", "🚀"]
	},
	{
		text: "Drop a ❤️ if you agree! Follow for more amazing content like this ✨",
		industry: "general",
		tone: "engaging",
		hashtags: ["#fyp", "#foryou", "#viral"],
		emojis: ["❤️", "✨", "🔥"]
	}
];

// Quick prompt suggestions
const QUICK_PROMPTS = [
	"Create a viral hook about morning routines",
	"Write a funny caption about coffee addiction",
	"Generate a motivational quote about success",
	"Make a trendy caption about self-care"
];

export const Texts = () => {
	const isDraggingOverTimeline = false;
	const [showAIGenerator, setShowAIGenerator] = useState(false);
	const [prompt, setPrompt] = useState("");
	const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
	const [showKeyboardHint, setShowKeyboardHint] = useState(false);
	
	const {
		loading,
		error,
		generatedTexts,
		generateTexts,
		clearGeneratedTexts,
		regenerateTexts
	} = useAITextGeneration();

	const handleAIGenerate = async () => {
		if (!prompt.trim()) return;
		
		console.log('🎯 Starting AI generation with prompt:', prompt);
		await generateTexts(prompt);
	};

	// Keyboard shortcuts
	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (showAIGenerator) {
				// Ctrl/Cmd + Enter to generate
				if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
					e.preventDefault();
					handleAIGenerate();
				}
				// Escape to close
				if (e.key === 'Escape') {
					e.preventDefault();
					handleClearAI();
				}
			}
		};

		document.addEventListener('keydown', handleKeyDown);
		return () => document.removeEventListener('keydown', handleKeyDown);
	}, [showAIGenerator, prompt]);

	const { currentSceneId, saveCurrentSceneState } = useStore();

	const handleAddText = () => {
		dispatch(ADD_TEXT, {
			payload: { ...TEXT_ADD_PAYLOAD, id: nanoid() },
			options: {},
		});
		
		// Save current scene state after adding text
		setTimeout(() => {
			saveCurrentSceneState();
		}, 100);
	};

	const handleAddAIText = (selectedText: string) => {
		dispatch(ADD_TEXT, {
			payload: { 
				...TEXT_ADD_PAYLOAD, 
				id: nanoid(),
				details: { ...TEXT_ADD_PAYLOAD.details, text: selectedText }
			},
			options: {},
		});
		
		// Save current scene state after adding AI text
		setTimeout(() => {
			saveCurrentSceneState();
		}, 100);
		
		// Don't close the AI generator, let user generate more
	};

	const handleCopyText = async (text: string, index: number) => {
		try {
			await navigator.clipboard.writeText(text);
			setCopiedIndex(index);
			setTimeout(() => setCopiedIndex(null), 2000);
		} catch (err) {
			console.error('Failed to copy text:', err);
		}
	};

	const handleClearAI = () => {
		setPrompt("");
		clearGeneratedTexts();
		setShowAIGenerator(false);
		setCopiedIndex(null);
	};

	// Use demo data if in demo mode
	const displayTexts = generatedTexts;
	const isLoading = loading;

	return (
		<div className="flex flex-1 flex-col">
			<div className="text-text-primary flex h-12 flex-none items-center px-4 text-sm font-medium">
				Text
			</div>
			<div className="flex flex-col gap-2 px-4">
				{/* Existing Add Text Button */}
				<Draggable
					data={TEXT_ADD_PAYLOAD}
					renderCustomPreview={
						<Button variant="secondary" className="w-60">
							Add text
						</Button>
					}
					shouldDisplayPreview={!isDraggingOverTimeline}
				>
					<div
						onClick={handleAddText}
						className={cn(
							buttonVariants({ variant: "default" }),
							"cursor-pointer",
						)}
					>
						Add text
					</div>
				</Draggable>

				{/* AI Generate Button */}
				<Button 
					variant="outline" 
					onClick={() => setShowAIGenerator(!showAIGenerator)}
					className="w-full gap-2 hover:bg-gradient-to-r hover:from-purple-50 hover:to-blue-50 dark:hover:from-purple-950/20 dark:hover:to-blue-950/20 transition-all duration-200"
				>
					<Sparkles className="h-4 w-4" />
					AI Generate Text
				</Button>

				{/* AI Generator Section */}
				{showAIGenerator && (
					<Card className="border-2 border-dashed border-purple-200 dark:border-purple-800 bg-gradient-to-br from-purple-50/50 to-blue-50/50 dark:from-purple-950/10 dark:to-blue-950/10">
						<CardContent className="p-4 space-y-4">
							{/* Header */}
							<div className="flex items-center justify-between">
								<div className="flex items-center gap-2">
									<Sparkles className="h-4 w-4 text-purple-600" />
									<Label className="text-sm font-semibold text-purple-900 dark:text-purple-100">AI Text Generator</Label>
								</div>
								<Button
									variant="ghost"
									size="sm"
									onClick={handleClearAI}
									className="h-6 w-6 p-0 hover:bg-red-100 dark:hover:bg-red-900/20"
								>
									<X className="h-4 w-4" />
								</Button>
							</div>

							{/* Input Fields */}
							<div className="space-y-3">
								<div>
									<Label className="text-xs text-muted-foreground font-medium">Describe what you want to create</Label>
									<Textarea
										placeholder="e.g., Create a viral hook about fitness motivation, or a funny caption about coffee..."
										value={prompt}
										onChange={(e) => setPrompt(e.target.value)}
										rows={3}
										className="resize-none text-sm border-purple-200 dark:border-purple-800 focus:border-purple-400 dark:focus:border-purple-600"
										onFocus={() => setShowKeyboardHint(true)}
										onBlur={() => setShowKeyboardHint(false)}
									/>
									{showKeyboardHint && (
										<div className="text-xs text-muted-foreground mt-1 flex items-center gap-2">
											<Zap className="h-3 w-3" />
											Press Ctrl+Enter to generate
										</div>
									)}
								</div>

								{/* Quick Prompt Suggestions */}
								<div className="space-y-2">
									<Label className="text-xs text-muted-foreground font-medium">Quick suggestions:</Label>
									<div className="flex flex-wrap gap-2">
										{QUICK_PROMPTS.map((suggestion, index) => (
											<Button
												key={index}
												variant="outline"
												size="sm"
												onClick={() => setPrompt(suggestion)}
												className="text-xs h-7 px-2 border-purple-200 text-purple-700 hover:bg-purple-50 dark:border-purple-800 dark:text-purple-300 dark:hover:bg-purple-950/20"
											>
												{suggestion}
											</Button>
										))}
									</div>
								</div>

								<Button 
									onClick={handleAIGenerate} 
									disabled={isLoading || !prompt.trim()}
									className="w-full gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
								>
									{isLoading ? (
										<Loader2 className="h-4 w-4 animate-spin" />
									) : (
										<Sparkles className="h-4 w-4" />
									)}
									{isLoading ? "Generating..." : "Generate Text Options"}
								</Button>
							</div>

							{/* Error Display */}
							{error && (
								<div className="p-3 text-sm text-red-700 bg-red-50 dark:bg-red-950/30 dark:text-red-200 rounded-lg border border-red-200 dark:border-red-800">
									<div className="flex items-center gap-2">
										<span className="text-lg">⚠️</span>
										{error}
									</div>
								</div>
							)}

							{/* Generated Text Options */}
							{displayTexts.length > 0 && (
								<div className="space-y-3">
									<div className="flex items-center justify-between">
										<Label className="text-sm font-medium text-purple-900 dark:text-purple-100">Generated Options:</Label>
										<Button
											variant="ghost"
											size="sm"
											onClick={regenerateTexts}
											disabled={isLoading}
											className="h-6 gap-1 text-purple-600 hover:text-purple-700"
										>
											<RefreshCw className="h-3 w-3" />
											Regenerate
										</Button>
									</div>
									
									{displayTexts.map((generatedText, index) => (
										<div key={index} className="p-4 border border-purple-200 dark:border-purple-800 rounded-lg bg-white dark:bg-gray-900 shadow-sm hover:shadow-md transition-all duration-200 space-y-3">
											<div className="flex items-start justify-between gap-3">
												<p className="text-sm flex-1 leading-relaxed">{generatedText.text}</p>
												<div className="flex items-center gap-1">
													<Button 
														size="sm" 
														variant="ghost"
														onClick={() => handleCopyText(generatedText.text, index)}
														className="h-8 w-8 p-0 hover:bg-gray-100 dark:hover:bg-gray-800"
														title="Copy to clipboard"
													>
														{copiedIndex === index ? (
															<Check className="h-4 w-4 text-green-600" />
														) : (
															<Copy className="h-4 w-4" />
														)}
													</Button>
													<Button 
														size="sm" 
														onClick={() => handleAddAIText(generatedText.text)}
														className="shrink-0 bg-purple-600 hover:bg-purple-700 text-white"
													>
														Add to Slide
													</Button>
												</div>
											</div>
											
											{/* Metadata */}
											<div className="flex items-center gap-2 text-xs text-muted-foreground">
												{generatedText.industry && (
													<Badge variant="secondary" className="text-xs bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
														{generatedText.industry}
													</Badge>
												)}
												{generatedText.tone && (
													<Badge variant="outline" className="text-xs border-purple-200 text-purple-600 dark:border-purple-800 dark:text-purple-400">
														{generatedText.tone}
													</Badge>
												)}
												<span className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
													{generatedText.text.length} chars
												</span>
											</div>
										</div>
									))}
								</div>
							)}
						</CardContent>
					</Card>
				)}
			</div>
		</div>
	);
};
