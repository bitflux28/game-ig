shader_type canvas_item;
// Pixel-art transparency: instead of blending, removes pixels in a 4x4 ordered
// (Bayer) pattern. fade = 0 shows everything, fade = 1 removes everything.
// Works in screen pixels, so at 480x270 the pattern is exactly one game pixel.

uniform float fade : hint_range(0.0, 1.0) = 0.0;

const float BAYER[16] = float[16](
	0.0, 8.0, 2.0, 10.0,
	12.0, 4.0, 14.0, 6.0,
	3.0, 11.0, 1.0, 9.0,
	15.0, 7.0, 13.0, 5.0
);

void fragment() {
	vec4 c = texture(TEXTURE, UV) * COLOR;
	ivec2 p = ivec2(mod(FRAGCOORD.xy, 4.0));
	float threshold = (BAYER[p.y * 4 + p.x] + 0.5) / 16.0;
	if (c.a < 0.01 || threshold < fade) {
		discard;
	}
	COLOR = c;
}
