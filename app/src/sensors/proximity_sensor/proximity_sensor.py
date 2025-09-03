import time
import json
import argparse
from dataclasses import dataclass, asdict
import itertools


@dataclass
class SensorConfig:
    sensor_id: str = "proximity_1"
    rate_hz: float = 20.0          # update frequency
    debounce_s: float = 0.05       # debounce filter
    cycle_s: float = 5.0           # how often an object passes (sec)
    detect_duration_s: float = 1.0 # how long the object blocks the beam


@dataclass
class Reading:
    sensor_id: str
    ts: float
    state: bool  # True = object detected (beam broken), False = clear


class MockProximitySensor:
    def __init__(self, cfg: SensorConfig):
        self.cfg = cfg
        self._state = False
        self._last_change = 0.0
        self._t0 = time.time()

    def read(self, now: float) -> Reading:
        # Simple periodic simulation: object passes every cycle_s seconds
        t_elapsed = now - self._t0
        cycle_pos = t_elapsed % self.cfg.cycle_s

        desired_state = (cycle_pos < self.cfg.detect_duration_s)

        # Debounce
        if desired_state != self._state and (now - self._last_change) >= self.cfg.debounce_s:
            self._state = desired_state
            self._last_change = now

        return Reading(
            sensor_id=self.cfg.sensor_id,
            ts=now,
            state=self._state
        )


def parse_args():
    p = argparse.ArgumentParser(description="Mock Proximity Sensor")
    p.add_argument("--sensor_id", default="proximity_1")
    p.add_argument("--rate_hz", type=float, default=20.0, help="Update rate (Hz)")
    p.add_argument("--debounce_s", type=float, default=0.05, help="Debounce filter (s)")
    p.add_argument("--cycle_s", type=float, default=5.0, help="Object passes every N seconds")
    p.add_argument("--detect_duration_s", type=float, default=1.0, help="How long beam is blocked (s)")
    return p.parse_args()


def main():
    args = parse_args()
    cfg = SensorConfig(
        sensor_id=args.sensor_id,
        rate_hz=args.rate_hz,
        debounce_s=args.debounce_s,
        cycle_s=args.cycle_s,
        detect_duration_s=args.detect_duration_s,
    )
    sensor = MockProximitySensor(cfg)

    period = 1.0 / max(1e-6, cfg.rate_hz)

    try:
        while True:
            now = time.time()
            reading = sensor.read(now)
            print(json.dumps(asdict(reading)), flush=True)
            time.sleep(max(0, period - (time.time() - now)))
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
