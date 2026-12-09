# Speaking practice and the tutor voice

Open **Speaking practice**, choose a scene and press **Listen to the tutor**. EnglishBoost uses a separate model for each part of the exchange. `gemini-3.5-flash-lite` reads the recording or typed reply and produces a transcript, one coaching tip, and the next line in character. `gemini-3.8-flash-tts` voices that line using the prebuilt **Sulafat** voice. The same question can be replayed from the generated audio player. [Google's audio-input guide](https://ai.google.dev/gemini-api/docs/audio) · [Google's speech-generation guide](https://ai.google.dev/gemini-api/docs/speech-generation)

## Enable the voice for an eligible deployment

Check the audience first. Google's Gemini Developer API terms require adult developers and exclude apps directed toward or likely to be accessed by under-18s. An EnglishBoost deployment serving teenagers needs a provider agreement that permits that audience before it sends learner recordings or prompts. Google also requires paid services for clients available in the EEA, Switzerland, and UK. [Gemini API terms](https://ai.google.dev/gemini-api/terms)

1. On an eligible project, use Google AI Studio to provision the Gemini API key and audition **Sulafat** with a line from the train-ticket scene. **Achird** and **Callirrhoe** are other prebuilt voices to try. [AI Studio speech generator](https://aistudio.google.com/generate-speech)
2. Set `GEMINI_API_KEY` in the app's ignored local `.env`. In the repository root, run `npm run ai:secret` with the Supabase CLI signed in and the project linked. The existing script uploads the key to the Edge Function secret store.
3. For a different voice, run `npx supabase secrets set GEMINI_TTS_VOICE=Achird` on the linked project. The default TTS model works without another secret. `GEMINI_TTS_MODEL` can select a compatible Interactions API TTS model if needed.
4. Run `npm run ai:deploy` to deploy the updated **ai** Edge Function. Deploy the frontend through the existing GitHub/Vercel workflow. Use HTTPS or localhost for the browser's microphone permission.
5. Sign in to a test account and open `/speaking?scene=rail`. Listen to the opening line. Record “I'd like to change my ticket,” stop, play it back, and choose **Send recording**. Check the transcript and coaching tip. Continue to hear the agent's follow-up, then retry the same answer or switch to typing.

## Tune the delivery

Edit the `speech_metadata.style` in `supabase/functions/ai/speaking.ts` and redeploy the Edge Function. Try this direction with the same prompt and two voices:

> Speak to one learner like a warm, curious conversation partner. Pause briefly between ideas. Stress the detail you are asking about.

Compare how each voice reads “Which **day** would you like to travel?” and “Can you give me an example?” Listen for a clear question and natural pauses. The reply text stays available if a device blocks playback, and the native player can replay the generated line. [Google's voice options and style controls](https://ai.google.dev/gemini-api/docs/speech-generation#voices)

Recordings stop after 45 seconds. Recording and listening back happen on the device until the learner presses **Send recording**. The Edge Function sends that turn to Google. Previous turns travel as text. EnglishBoost keeps this role-play in the open page's memory. For provider-side data handling, see [Google's terms](https://ai.google.dev/gemini-api/terms).
