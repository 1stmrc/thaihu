// Tên file: thuong-nhan-loc-du-lieu-tong-hop.js
// Chức năng duy nhất: Quét toàn bộ Data Team và lọc danh sách tài khoản chưa xong (< 3/3) cho Tab Tổng Hợp.

function collectIncompleteMerchantAccounts() {
    if (typeof systemDatabase === 'undefined' || !systemDatabase.teams) {
        return { dataTeams: [], incompleteList: [] };
    }

    let dataTeams = systemDatabase.teams.filter(t => t.type === 'data' || !t.type);
    let incompleteList = [];

    dataTeams.forEach((team, tIdx) => {
        let teamLabel = team.name || String.fromCharCode(65 + tIdx);
        let memberIds = team.memberIds || (team.members ? team.members.map(m => m.id) : []);

        memberIds.forEach(mId => {
            let mem = (systemDatabase.members && systemDatabase.members[mId]) ||
                      (team.members && team.members.find(m => m.id === mId));
            if (!mem || !mem.name || mem.name.trim() === '') return;
            if (mem.isLocked || mem.merchantLocked) return;

            let runs = parseInt(mem.merchantRuns) || 0;
            if (runs < 3) {
                let fullDisplayName = (typeof getMemberFullDisplayTitle === 'function')
                    ? getMemberFullDisplayTitle(mem, team)
                    : mem.name;
                let pureCoreName = (typeof getPureCoreAccountName === 'function')
                    ? getPureCoreAccountName(mem.name)
                    : mem.name;

                let rawHour = (mem.merchantLastHour !== undefined && mem.merchantLastHour !== null && mem.merchantLastHour !== '')
                    ? (String(mem.merchantLastHour).endsWith('h') ? mem.merchantLastHour : mem.merchantLastHour + 'h')
                    : (mem.merchantCheckTime || mem.merchantCheckHour || mem.merchantLastCheck || '0h');

                incompleteList.push({
                    memberId: mem.id || mId,
                    teamId: team.id,
                    teamIndex: tIdx,
                    teamLabel: teamLabel,
                    member: mem,
                    fullDisplayName: fullDisplayName,
                    pureCoreName: pureCoreName,
                    runs: runs,
                    checkStr: rawHour
                });
            }
        });
    });

    return { dataTeams, incompleteList };
}

window.collectIncompleteMerchantAccounts = collectIncompleteMerchantAccounts;
