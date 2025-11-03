import * as vscode from 'vscode';

export class DevFlowTelemetry {
    private context: vscode.ExtensionContext;
    private isEnabled: boolean;

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
        this.isEnabled = vscode.workspace.getConfiguration('devflow').get('privacyMode', true) ? false : true;
    }

    trackEvent(eventName: string, properties?: { [key: string]: any }): void {
        if (!this.isEnabled) {
            this.trackLocally(eventName, properties);
            return;
        }

        console.log(`📊 DevFlow Telemetry: ${eventName}`, properties);
    }

    trackError(error: Error, context?: string): void {
        if (!this.isEnabled) {
            this.trackErrorLocally(error, context);
            return;
        }

        console.error(`🚨 DevFlow Error: ${context || 'Unknown'}`, error);
    }

    trackPerformance(metric: string, duration: number): void {
        if (!this.isEnabled) {
            this.trackLocally('performance', { metric, duration });
            return;
        }

        console.log(`⏱️ DevFlow Performance: ${metric} took ${duration}ms`);
    }

    private trackLocally(eventName: string, properties?: { [key: string]: any }): void {
        const events = this.context.globalState.get<any[]>('devflow:localEvents') || [];
        events.push({
            event: eventName,
            properties,
            timestamp: new Date().toISOString()
        });
        
        if (events.length > 100) {
            events.splice(0, events.length - 100);
        }
        
        this.context.globalState.update('devflow:localEvents', events);
    }

    private trackErrorLocally(error: Error, context?: string): void {
        const errors = this.context.globalState.get<any[]>('devflow:localErrors') || [];
        errors.push({
            error: error.message,
            stack: error.stack,
            context: context || 'Unknown',
            timestamp: new Date().toISOString()
        });
        
        if (errors.length > 50) {
            errors.splice(0, errors.length - 50);
        }
        
        this.context.globalState.update('devflow:localErrors', errors);
    }

    getLocalEvents(): any[] {
        return this.context.globalState.get<any[]>('devflow:localEvents') || [];
    }

    getLocalErrors(): any[] {
        return this.context.globalState.get<any[]>('devflow:localErrors') || [];
    }

    clearLocalData(): void {
        this.context.globalState.update('devflow:localEvents', []);
        this.context.globalState.update('devflow:localErrors', []);
    }
}