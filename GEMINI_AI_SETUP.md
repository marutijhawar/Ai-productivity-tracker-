# Gemini AI Integration Setup Guide

This guide will help you complete the setup of the Gemini AI integration for your productivity app.

## What's Been Implemented

✅ **Database Migration** - Created migration file for AI-related tables
✅ **Supabase Edge Function** - Created secure API proxy for Gemini
✅ **AI Service Layer** - Client-side service for AI operations
✅ **Notification Service** - Smart notification system for tasks
✅ **UI Components** - AI suggestion cards and settings panels
✅ **TaskWorkspace Integration** - AI suggestions on task pages
✅ **Settings Page** - AI and notification preferences
✅ **Notification Scheduler** - Background task monitoring

## Prerequisites

Before proceeding, ensure you have:

1. **Supabase CLI** installed
   ```bash
   npm install -g supabase
   ```

2. **Google Gemini API Key**
   - Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a new API key
   - Keep it safe for the next steps

## Step 1: Apply Database Migration

The migration file is located at:
`supabase/migrations/20251115000000_ai_features.sql`

### Option A: Using Supabase CLI (Recommended)

1. Login to Supabase:
   ```bash
   cd ai-productivity
   supabase link --project-ref tmhleacgvbvsmsfzuibv
   ```

2. Apply the migration:
   ```bash
   supabase db push
   ```

### Option B: Using Supabase Dashboard

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Open your project: `tmhleacgvbvsmsfzuibv`
3. Navigate to **SQL Editor**
4. Copy the contents of `supabase/migrations/20251115000000_ai_features.sql`
5. Paste and **Run** the SQL

## Step 2: Deploy Edge Function

The Edge Function is located at:
`supabase/functions/generate-ai-suggestion/index.ts`

### Deploy the Function

1. Make sure you're linked to your Supabase project:
   ```bash
   cd ai-productivity
   supabase link --project-ref tmhleacgvbvsmsfzuibv
   ```

2. Deploy the Edge Function:
   ```bash
   supabase functions deploy generate-ai-suggestion
   ```

## Step 3: Configure Gemini API Key

You need to add your Gemini API key as a secret in Supabase:

### Using Supabase CLI:

```bash
supabase secrets set GEMINI_API_KEY=your_api_key_here
```

### Using Supabase Dashboard:

1. Go to **Project Settings** → **Edge Functions**
2. Add a new secret:
   - Name: `GEMINI_API_KEY`
   - Value: Your Gemini API key

## Step 4: Test the Integration

1. **Start your development server:**
   ```bash
   npm run dev
   ```

2. **Navigate to a task:**
   - Create or open a task
   - You should see an "AI Productivity Assistant" section
   - Click "Get Task Strategy" or "Time Management Tips"
   - The AI should generate suggestions based on your task

3. **Configure Settings:**
   - Go to Settings page
   - Enable/disable AI suggestions
   - Configure notification preferences
   - Allow browser notifications when prompted

4. **Test Notifications:**
   - Create a task with a due date in the near future
   - The notification scheduler will check periodically
   - You should receive browser notifications for:
     - Overdue tasks
     - Tasks due within 24 hours

## Features Overview

### AI Suggestions

The AI can provide three types of suggestions:

1. **Completion Strategy** - Step-by-step guide to complete your task
2. **Time Management** - Advice on when and how long to work
3. **Productivity Insight** - Weekly summaries and pattern analysis

### Smart Notifications

The system monitors your tasks and sends notifications for:

- **Overdue tasks** - Tasks past their due date
- **Upcoming deadlines** - Tasks due within 24 hours
- **AI suggestions** - Proactive productivity tips

Notification frequency can be customized in Settings (1-24 hours).

### Settings

In the Settings page, you can:

- **Enable/Disable AI** - Turn AI suggestions on or off
- **Enable/Disable Notifications** - Control browser notifications
- **Notification Frequency** - How often to check for reminders
- **Work Hours** - Define your typical work schedule

## Troubleshooting

### Edge Function Issues

**Error: "GEMINI_API_KEY not configured"**
- Make sure you've set the Gemini API key as a secret (Step 3)
- Redeploy the Edge Function after setting secrets

**Error: "Failed to generate AI suggestion"**
- Check your Gemini API key is valid
- Ensure you haven't exceeded API quota
- Check Supabase Edge Function logs in the dashboard

### Database Issues

**Error: "relation does not exist"**
- The migration hasn't been applied
- Follow Step 1 to apply the database migration

**Error: "column does not exist"**
- Your profiles table might not have the new AI fields
- Re-run the migration

### Notification Issues

**Notifications not appearing**
- Check browser notification permissions
- Enable notifications in Settings
- Make sure you're within work hours (or disable work hours check)

## API Costs

The integration uses **Gemini 1.5 Flash** model which is:
- Free tier: 15 requests per minute
- Very cost-effective for production use

To manage costs:
- AI suggestions are only generated when requested
- Results are cached in the database
- Users can disable AI features in Settings

## Security

The architecture ensures security:

✅ API key stored in Supabase secrets (never exposed to client)
✅ All AI requests go through authenticated Edge Function
✅ Row Level Security (RLS) enforced on all tables
✅ User data never leaves Supabase infrastructure

## Next Steps

After completing the setup, you can:

1. **Customize AI Prompts** - Edit `supabase/functions/generate-ai-suggestion/index.ts`
2. **Add More Suggestion Types** - Extend the AI service
3. **Improve Notifications** - Add more notification triggers
4. **Analytics** - Track AI usage and user engagement

## Support

If you encounter issues:

1. Check Supabase logs in the dashboard
2. Inspect browser console for client-side errors
3. Review Edge Function logs for API errors
4. Verify database migrations were applied successfully

---

**Congratulations!** 🎉 Your AI-powered productivity app is ready to use!
