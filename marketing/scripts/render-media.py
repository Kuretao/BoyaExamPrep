"""Create GIF demonstrations and a captioned 30-second portrait MP4, locally.
Install Pillow and imageio-ffmpeg in an isolated environment; no external API.
"""
from pathlib import Path
import json, subprocess
from PIL import Image
import imageio_ffmpeg

root=Path('marketing/assets')
for name,files,durations in [
 ('flashcards',['card-front','card-back','card-next'],[1800,2400,1600]),
 ('conversation',['chat-start','chat-reply'],[1800,2800])]:
 frames=[Image.open(root/'frames'/f'{f}.png').convert('RGB').resize((390,844)) for f in files]
 frames[0].save(root/'demos'/f'{name}.gif',save_all=True,append_images=frames[1:],duration=durations,loop=0,optimize=True)

ffmpeg=imageio_ffmpeg.get_ffmpeg_exe()
playlist=root/'frames'/'presentation.ffconcat'
playlist.write_text('ffconcat version 1.0\n'+''.join(f"file 'slide-{i}.png'\nduration 5\n" for i in range(1,7))+"file 'slide-6.png'\n")
subprocess.run([ffmpeg,'-hide_banner','-loglevel','warning','-y','-f','concat','-safe','0','-i',str(playlist),'-vf','fps=24,format=yuv420p','-t','30','-c:v','libx264','-preset','medium','-crf','23','-movflags','+faststart',str(root/'demos'/'overview.mp4')],check=True)
report={'video':{'file':'demos/overview.mp4','durationSeconds':30,'width':1080,'height':1920,'fps':24,'codec':'H.264','audio':'None; presentation uses burned-in Russian captions, no unlicensed music'},'gifs':['demos/flashcards.gif','demos/conversation.gif'],'source':'Actual captured application screens in fresh demo sessions','tool':'FFmpeg via imageio-ffmpeg, Pillow; local generation'}
(root/'media-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False))
