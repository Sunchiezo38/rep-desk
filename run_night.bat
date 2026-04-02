@echo off
cd /d E:\rep_desk_project\rep-desk
echo [1/7] Board polish - Start
claude -p --dangerously-skip-permissions < overnight_prompt_1.md
echo [1/7] Done
timeout /t 3000 /nobreak
echo [2/7] AI features - Start
claude -p --dangerously-skip-permissions < overnight_prompt_2.md
echo [2/7] Done
timeout /t 3000 /nobreak
echo [3/7] UX collab - Start
claude -p --dangerously-skip-permissions < overnight_prompt_3.md
echo [3/7] Done
timeout /t 3000 /nobreak
echo [4/7] Testing - Start
claude -p --dangerously-skip-permissions < overnight_prompt_4.md
echo [4/7] Done
timeout /t 3000 /nobreak
echo [5/7] Widgets - Start
claude -p --dangerously-skip-permissions < overnight_prompt_5.md
echo [5/7] Done
timeout /t 3000 /nobreak
echo [6/7] Polish - Start
claude -p --dangerously-skip-permissions < overnight_prompt_6.md
echo [6/7] Done
timeout /t 3000 /nobreak
echo [7/7] Verify - Start
claude -p --dangerously-skip-permissions < overnight_prompt_7.md
echo [7/7] Done
echo ALL FINISHED
pause
