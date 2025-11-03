import * as vscode from 'vscode';
import { CodeAnalysisEngine } from './engines/codeAnalysis';
import { BugPreventionEngine } from './engines/bugPrevention';
import { GitWorkflowEngine } from './engines/gitWorkflow';
import { DashboardPanel } from './panels/DashboardPanel';
import { StatusBarManager } from './managers/statusBar';
import { DevFlowTelemetry } from './utils/telemetry';

export function activate(context: vscode.ExtensionContext) {
    console.log('🚀 DevFlow Accelerator is now active!');

    // Initialize telemetry (privacy-first)
    const telemetry = new DevFlowTelemetry(context);
    
    // Initialize core engines
    const codeAnalysis = new CodeAnalysisEngine(context, telemetry);
    const bugPrevention = new BugPreventionEngine(context, telemetry);
    const gitWorkflow = new GitWorkflowEngine(context, telemetry);
    
    // Initialize UI components
    const dashboard = new DashboardPanel(context, {
        codeAnalysis,
        bugPrevention,
        gitWorkflow
    });
    
    const statusBar = new StatusBarManager();

    // Register commands
    const commands = [
        vscode.commands.registerCommand('devflow.analyzeCode', async () => {
            await codeAnalysis.analyzeCurrentFile();
            statusBar.showAnalysisComplete();
        }),
        
        vscode.commands.registerCommand('devflow.previewInsights', async () => {
            await codeAnalysis.showInsights();
        }),
        
        vscode.commands.registerCommand('devflow.createSmartPR', async () => {
            await gitWorkflow.createSmartPullRequest();
        }),
        
        vscode.commands.registerCommand('devflow.detectBugs', async () => {
            await bugPrevention.detectPotentialBugs();
        }),
        
        vscode.commands.registerCommand('devflow.optimizePerformance', async () => {
            await codeAnalysis.optimizePerformance();
        }),
        
        vscode.commands.registerCommand('devflow.showDashboard', () => {
            dashboard.show();
        }),
        
        vscode.commands.registerCommand('devflow.autofix', async () => {
            await bugPrevention.autoFixIssues();
        }),
        
        vscode.commands.registerCommand('devflow.guideme', async () => {
            await codeAnalysis.provideGuidance();
        })
    ];

    // Add to subscriptions
    commands.forEach(command => context.subscriptions.push(command));
    context.subscriptions.push(dashboard, statusBar);

    // Real-time analysis on file changes
    vscode.workspace.onDidSaveTextDocument(async (document) => {
        if (vscode.workspace.getConfiguration('devflow').get('enableAIAnalysis')) {
            await codeAnalysis.analyzeDocument(document);
        }
    });

    // Proactive bug detection
    vscode.window.onDidChangeTextEditorSelection(async (event) => {
        if (event.selections.length > 0 && vscode.workspace.getConfiguration('devflow').get('autoDetectBugs')) {
            await bugPrevention.analyzeSelection(event.textEditor.document, event.selections[0]);
        }
    });

    // Git workflow automation
    vscode.window.onDidOpenTextDocument(async (document) => {
        if (document.uri.scheme === 'git' && vscode.workspace.getConfiguration('devflow').get('enableGitAutomation')) {
            await gitWorkflow.handleGitFile(document);
        }
    });

    // Initialize status bar
    statusBar.initialize();

    // Show welcome message
    vscode.window.showInformationMessage(
        '🎯 DevFlow Accelerator is ready! Press Ctrl+Shift+A to analyze your code.',
        'Open Dashboard',
        'Get Started'
    ).then(selection => {
        if (selection === 'Open Dashboard') {
            dashboard.show();
        } else if (selection === 'Get Started') {
            vscode.commands.executeCommand('devflow.analyzeCode');
        }
    });
}

export function deactivate() {
    console.log('🛑 DevFlow Accelerator is now deactivated');
}