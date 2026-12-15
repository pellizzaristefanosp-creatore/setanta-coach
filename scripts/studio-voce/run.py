import asyncio, json, os, sys, certifi
certifi.where = lambda: "/root/.ccr/ca-bundle.crt"
import edge_tts
VOICES = {"it": ("it-IT-GiuseppeMultilingualNeural", "+4%"), "en": ("en-GB-RyanNeural", "-10%")}
async def main(jobs, outdir):
    proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    for j in jobs:
        out = os.path.join(outdir, j["file"])
        if os.path.exists(out) and os.path.getsize(out) > 1000: continue
        v, rate = VOICES[j["voice"]]
        for attempt in range(4):
            try:
                await edge_tts.Communicate(j["text"], v, rate=rate, proxy=proxy).save(out); break
            except Exception as e:
                print("retry", j["file"], e); await asyncio.sleep(2 + attempt * 3)
    print("done")
asyncio.run(main(json.load(open(sys.argv[1])), sys.argv[2]))
