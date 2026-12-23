import { WaveLayers } from "@/components/marketing/WaveLayers";
import { ArrowRightIcon } from "@/components/marketing/icons";
import { waveHandlers } from "@/components/marketing/radialWave";
import { Button } from "@/components/ui/Button";
import { cx } from "@/lib/cx";

/** Only the surface responds to the pointer. Submission never waits for it. */
export function AuthSubmit({
  label, loading, className,
}: {
  label: string;
  loading: boolean;
  className: string;
}) {
  return (
    <Button
      {...waveHandlers}
      onPointerCancel={waveHandlers.onPointerLeave}
      type="submit"
      size="lg"
      fullWidth
      loading={loading}
      trailingIcon={<ArrowRightIcon />}
      iconMotion="forward"
      className={cx("animate-fade-up [--enter-delay:280ms]", className)}
    >
      {label}
      <WaveLayers sizer={label} icon={<ArrowRightIcon />}>{label}</WaveLayers>
    </Button>
  );
}
