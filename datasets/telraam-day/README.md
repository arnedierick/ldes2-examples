# Telraam traffic counts in Flanders, one day

The same LDES 1.0 as [telraam](../telraam), for a whole day instead of two hours: 28 October 2026, from 00:00 until
24:00 (UTC). That is about 695 000 members, so this dataset shows how the LDES 1.0 and the LDES 2.0 compare on a large
part of the stream, where [telraam](../telraam) is the small default.

```bash
npm run convert -- telraam-day
npm run check -- telraam-day --sample 100
```

## From LDES 1.0 to LDES 2.0

- **Window.** As for [telraam](../telraam): the client starts at the fragment of every hour of the day
  (`source.fragments`), as the relations of the LDES 1.0 do not let it skip to a time window.
- **Pages.** Every fragment of an hour is a linked list of pages of 500 members. Every page of the LDES 2.0 holds the
  members of one page of the LDES 1.0, in the same order (`"pages": { "source": true }`): about 1 400 pages of 500
  members, except the last page of every hour. Both versions are so compared with the same pages.
- **Membership, order and size of the source:** as for [telraam](../telraam). All members of an hour have the same
  timestamp, the start of that hour.

Telraam keeps one year of counts, so this day can be converted until the end of October 2027. Convert it on the day
you record its LDES 1.0 for a comparison.

## License

[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/), as all Telraam data: see [telraam](../telraam).
