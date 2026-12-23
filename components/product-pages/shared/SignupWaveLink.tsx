"use client";

import { ArrowRightIcon } from "@/components/marketing/icons";
import { waveHandlers } from "@/components/marketing/radialWave";
import { WaveLayers } from "@/components/marketing/WaveLayers";
import { signupItem } from "@/components/site/navigation";
import { ButtonLink } from "@/components/ui/Button";

/** "Ücretsiz başla" with the round wave of the button on the home page. */
export function SignupWaveLink() {
  return (
    <ButtonLink
      href={signupItem.href}
      {...waveHandlers}
      trailingIcon={<ArrowRightIcon />}
    >
      {signupItem.label}
      <WaveLayers sizer={signupItem.label} icon={<ArrowRightIcon />}>
        {signupItem.label}
      </WaveLayers>
    </ButtonLink>
  );
}
