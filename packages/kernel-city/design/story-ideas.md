# Story ideas — not yet placed

Owner's ideas waiting for a home in the pilot or a later episode. Each says what
the viewer would learn and what makes it fair-play.

## The Wheel (owner, 2026-12-15)

A clue that someone has quietly become a member of the mysterious and powerful
**wheel** group.

**In the city.** The Wheel is a guild with a round hall and a big brass wheel over
the door. Its members may knock on the root door (`sudo`, and `su` where
`pam_wheel` is on). Nobody remembers who let the newest member in.
The name comes from "big wheel", meaning an important person; the group goes
back to TENEX/TOPS-20 and BSD. Arch and Fedora/RHEL still use `wheel` for
sudo (`%wheel ALL=(ALL) ALL` in /etc/sudoers). Debian and Ubuntu call it
`sudo`. Say which distro the city runs.

**The clues, each a real artefact:**
- `/etc/group` has a name on the end of the line: `wheel:x:10:shelby,mallory`.
- `/etc/group-` (shadow-utils keeps the previous copy) does not:
  `diff /etc/group- /etc/group` shows the exact change.
- The log says who did it and when. usermod/gpasswd write to the auth log, so
  `journalctl _COMM=usermod` shows `add 'mallory' to group 'wheel'`.
- `id mallory` shows `10(wheel)`.

**The kernel twist.** The kernel has never heard the word "wheel". It only knows
GID 10, in each process's credentials. The login program reads /etc/group *once*,
at login (initgroups → setgroups()). The list is then copied into the session's
processes and lives on there, whatever the file says later. So:
- `grep Groups /proc/<pid>/status` shows the GIDs a running process actually holds.
- **Timeline clue:** the file says she is in wheel, but her old session's
  `Groups:` has no 10. So she was added *after* that login.
- **Cover-up clue (the better one):** the file says she is *not* in wheel, but a
  running process still has 10 in `Groups:`. So someone added her, she logged in,
  and then someone removed her to hide it. Her session kept the key.

Teaches: users and groups are only numbers to the kernel; /etc/group is a
record, not the truth for running processes; credentials are copied at login;
sudoers and the wheel group; why "log out and back in" makes a new group work.

## Big Trouble in Little Endian (owner's title, 2026-12-16)

Placed as **EP10** in DESIGN.md §6. A server "listening on 8080" that nobody can reach.

**The bug.** `addr.sin_port = 8080;` with no `htons()`. On a little-endian machine
the bytes `1F 90` land backwards, so the kernel binds **36895** (`0x901F`).

**The clues, each a real artefact:**
- `ss -ltnp` shows the server on `*:36895`, a port nobody asked for.
- `strace` decodes the call as `bind(3, {sa_family=AF_INET, sin_port=htons(36895), …}) = 0`.
- `lscpu | grep 'Byte Order'` prints `Little Endian`.
- `/proc/net/tcp` shows `0100007F:901F`. The address is printed in host order (so 127.0.0.1
  looks reversed) but the port is converted, which is a good fair-play puzzle in itself.

**The twist.** The code was written on a big-endian machine (an s390x freighter in the
harbour), where host order *is* network order and the missing `htons()` is harmless.

**In the city.** The Little Endian quarter writes its house numbers smallest digit first. The
packet lighters off eth0's tug are addressed big end first. A docker reading
the ship's manifest the local way delivers to the wrong berth.

Teaches: byte order; network byte order; `htons`/`ntohs`/`htonl`; reading `ss` and
`/proc/net/tcp`; why "works on my machine" can be an architecture difference.
